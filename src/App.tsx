/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { ScheduleTimeline } from './components/ScheduleTimeline';
import { SummaryBar } from './components/SummaryBar';
import { TaskPlannerForm } from './components/TaskPlannerForm';
import { BlockType, TaskInput } from './types/planner';
import {
  CLASSES_END_MINUTES,
  DEFAULT_START_TIME,
  DEFAULT_TASKS,
  calculateScheduleSummary,
  createEmptyTasks,
  generateDaySchedule,
  parseTimeToMinutes,
} from './utils/schedule';

const STORAGE_KEY = 'dayblock_planner_v1';

interface SavedPlannerState {
  tasks: TaskInput[];
  startTime: string;
  sortByPriority: boolean;
  hasGeneratedPlan: boolean;
  completedTaskIds: string[];
}

function loadInitialState(): SavedPlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedPlannerState>;
      if (Array.isArray(parsed.tasks) && parsed.tasks.length === 5) {
        return {
          tasks: parsed.tasks,
          startTime: typeof parsed.startTime === 'string' ? parsed.startTime : DEFAULT_START_TIME,
          sortByPriority:
            typeof parsed.sortByPriority === 'boolean' ? parsed.sortByPriority : true,
          hasGeneratedPlan:
            typeof parsed.hasGeneratedPlan === 'boolean' ? parsed.hasGeneratedPlan : false,
          completedTaskIds: Array.isArray(parsed.completedTaskIds)
            ? parsed.completedTaskIds
            : [],
        };
      }
    }
  } catch {
    // Ignore storage parse failures and fall back to defaults
  }

  return {
    tasks: DEFAULT_TASKS,
    startTime: DEFAULT_START_TIME,
    sortByPriority: true,
    hasGeneratedPlan: false,
    completedTaskIds: [],
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [tasks, setTasks] = useState<TaskInput[]>(initial.tasks);
  const [startTime, setStartTime] = useState<string>(initial.startTime);
  const [sortByPriority, setSortByPriority] = useState<boolean>(initial.sortByPriority);
  const [hasGeneratedPlan, setHasGeneratedPlan] = useState<boolean>(initial.hasGeneratedPlan);
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(
    () => new Set(initial.completedTaskIds)
  );
  const [activeFilter, setActiveFilter] = useState<'All' | BlockType>('All');
  const [validationError, setValidationError] = useState<string | null>(null);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const scheduleSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const payload: SavedPlannerState = {
        tasks,
        startTime,
        sortByPriority,
        hasGeneratedPlan,
        completedTaskIds: Array.from(completedTaskIds),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [tasks, startTime, sortByPriority, hasGeneratedPlan, completedTaskIds]);

  const scheduleBlocks = useMemo(
    () => generateDaySchedule(tasks, startTime, sortByPriority, hasGeneratedPlan),
    [tasks, startTime, sortByPriority, hasGeneratedPlan]
  );

  const summary = useMemo(
    () => calculateScheduleSummary(scheduleBlocks, completedTaskIds),
    [scheduleBlocks, completedTaskIds]
  );

  const handleUpdateTask = (index: number, patch: Partial<TaskInput>) => {
    setTasks((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleGeneratePlan = (e: React.FormEvent) => {
    e.preventDefault();

    const startMinutes = parseTimeToMinutes(startTime);
    if (startMinutes < CLASSES_END_MINUTES) {
      setValidationError('Please select a start time of 3:40 PM or later after classes end.');
      return;
    }

    const filledTasks = tasks.filter((t) => t.name.trim().length > 0);
    if (filledTasks.length === 0) {
      setValidationError('Please enter at least one task name before generating your day plan.');
      return;
    }

    const invalidDuration = filledTasks.some((t) => !t.durationMinutes || t.durationMinutes < 5);
    if (invalidDuration) {
      setValidationError('Each named task needs a duration of at least 5 minutes.');
      return;
    }

    setValidationError(null);
    setHasGeneratedPlan(true);
    setActiveFilter('All');

    // On mobile screens, smoothly scroll to the generated schedule
    if (window.innerWidth < 1024 && scheduleSectionRef.current) {
      scheduleSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setCompletedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const handleResetEdit = () => {
    setHasGeneratedPlan(false);
    setCompletedTaskIds(new Set());
    setActiveFilter('All');
    setValidationError(null);
    firstInputRef.current?.focus();
    firstInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleLoadSampleTasks = () => {
    setTasks(DEFAULT_TASKS);
    setStartTime(DEFAULT_START_TIME);
    setValidationError(null);
    setCompletedTaskIds(new Set());
  };

  const handleClearTasks = () => {
    setTasks(createEmptyTasks());
    setHasGeneratedPlan(false);
    setCompletedTaskIds(new Set());
    setValidationError(null);
    firstInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            DayBlock
          </a>

          <nav
            aria-label="Workspace sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#summary"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Daily Summary
            </a>
            <a
              href="#task-setup"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Task Setup
            </a>
            <a
              href="#schedule"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Day Timeline
            </a>
          </nav>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print Plan
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Intro */}
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Time-Block Day Planner
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Schedule your afternoon and evening tasks around your fixed college classes with automatic recovery breaks.
          </p>
        </div>

        {/* Summary Strip */}
        <div id="summary">
          <SummaryBar summary={summary} hasGeneratedPlan={hasGeneratedPlan} />
        </div>

        {/* Two-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-6 items-start">
          <div id="task-setup" className="no-print">
            <TaskPlannerForm
              tasks={tasks}
              startTime={startTime}
              sortByPriority={sortByPriority}
              validationError={validationError}
              hasGeneratedPlan={hasGeneratedPlan}
              onUpdateTask={handleUpdateTask}
              onStartTimeChange={setStartTime}
              onSortByPriorityChange={setSortByPriority}
              onGeneratePlan={handleGeneratePlan}
              onLoadSampleTasks={handleLoadSampleTasks}
              onClearTasks={handleClearTasks}
              firstInputRef={firstInputRef}
            />
          </div>

          <div id="schedule" ref={scheduleSectionRef}>
            <ScheduleTimeline
              blocks={scheduleBlocks}
              hasGeneratedPlan={hasGeneratedPlan}
              startTime={startTime}
              activeFilter={activeFilter}
              completedTaskIds={completedTaskIds}
              onFilterChange={setActiveFilter}
              onToggleTaskComplete={handleToggleTaskComplete}
              onResetEdit={handleResetEdit}
            />
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>College Timetable: 8:40 AM – 3:40 PM · 15-min break auto-added after tasks ≥ 60m</span>
          <span>Changes saved locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}
