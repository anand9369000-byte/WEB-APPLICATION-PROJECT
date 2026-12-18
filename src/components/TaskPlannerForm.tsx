import React, { useRef } from 'react';
import { CalendarCheck2, CalendarClock, Eraser, RotateCcw } from 'lucide-react';
import { Priority, TaskInput } from '../types/planner';
import { CLASSES_END_MINUTES, formatMinutesToTime, parseTimeToMinutes } from '../utils/schedule';

interface TaskPlannerFormProps {
  tasks: TaskInput[];
  startTime: string;
  sortByPriority: boolean;
  validationError: string | null;
  hasGeneratedPlan: boolean;
  onUpdateTask: (index: number, patch: Partial<TaskInput>) => void;
  onStartTimeChange: (value: string) => void;
  onSortByPriorityChange: (checked: boolean) => void;
  onGeneratePlan: (e: React.FormEvent) => void;
  onLoadSampleTasks: () => void;
  onClearTasks: () => void;
  firstInputRef: React.RefObject<HTMLInputElement | null>;
}

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

const PRIORITY_BUTTON_STYLES: Record<Priority, { active: string; idle: string }> = {
  High: {
    active: 'bg-purple-600 text-white border-purple-600',
    idle: 'bg-white text-slate-600 border-slate-200 hover:bg-purple-50 hover:text-purple-800',
  },
  Medium: {
    active: 'bg-orange-500 text-white border-orange-500',
    idle: 'bg-white text-slate-600 border-slate-200 hover:bg-orange-50 hover:text-orange-800',
  },
  Low: {
    active: 'bg-amber-600 text-white border-amber-600',
    idle: 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:text-amber-800',
  },
};

export function TaskPlannerForm({
  tasks,
  startTime,
  sortByPriority,
  validationError,
  hasGeneratedPlan,
  onUpdateTask,
  onStartTimeChange,
  onSortByPriorityChange,
  onGeneratePlan,
  onLoadSampleTasks,
  onClearTasks,
  firstInputRef,
}: TaskPlannerFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const startMinutes = parseTimeToMinutes(startTime);
  const isBeforeClassesEnd = startMinutes < CLASSES_END_MINUTES;

  return (
    <section
      aria-labelledby="task-setup-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="task-setup-heading" className="text-lg font-semibold text-slate-900">
            Custom After-Class Tasks
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Enter up to 5 tasks. Tasks 60 min or longer automatically get a 15-min break after them.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadSampleTasks}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Load Sample
          </button>
          <button
            type="button"
            onClick={onClearTasks}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <form ref={formRef} onSubmit={onGeneratePlan} className="flex flex-col gap-5" noValidate>
        {/* Start time selector */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <label
              htmlFor="after-class-start-time"
              className="text-sm font-medium text-slate-800 flex items-center gap-2"
            >
              <CalendarClock className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Start Time After Classes
            </label>
            <span className="text-xs text-slate-500">
              Classes finish at 3:40 PM · Currently set to{' '}
              <strong className="font-mono tabular-nums text-slate-700">
                {formatMinutesToTime(startMinutes)}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              id="after-class-start-time"
              type="time"
              value={startTime}
              min="15:40"
              onChange={(e) => onStartTimeChange(e.target.value)}
              className="h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>
        </div>

        {isBeforeClassesEnd && (
          <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            Start time must be 3:40 PM or later so tasks do not overlap with Class Block 3.
          </p>
        )}

        {/* 5 Task Rows */}
        <div className="flex flex-col divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {tasks.map((task, index) => (
            <div key={task.id} className="p-3.5 sm:p-4 bg-white flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums w-6 shrink-0">
                  0{index + 1}.
                </span>
                <label htmlFor={`task-name-${task.id}`} className="sr-only">
                  Task {index + 1} Name
                </label>
                <input
                  ref={index === 0 ? firstInputRef : undefined}
                  id={`task-name-${task.id}`}
                  type="text"
                  value={task.name}
                  maxLength={80}
                  onChange={(e) => onUpdateTask(index, { name: e.target.value })}
                  placeholder={`Task ${index + 1} name (e.g., Study Calculus)`}
                  className="w-full h-10 px-3 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pl-8">
                {/* Duration input */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`task-duration-${task.id}`}
                    className="text-xs font-medium text-slate-600 whitespace-nowrap"
                  >
                    Duration
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id={`task-duration-${task.id}`}
                      type="number"
                      min={5}
                      max={300}
                      step={5}
                      value={task.durationMinutes || ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const parsed = raw === '' ? 0 : Math.max(0, Math.min(300, Number(raw)));
                        onUpdateTask(index, { durationMinutes: parsed });
                      }}
                      className="w-20 h-10 pl-2.5 pr-8 text-sm font-mono tabular-nums text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                    <span className="absolute right-2.5 text-xs text-slate-400 pointer-events-none">
                      m
                    </span>
                  </div>
                </div>

                {/* Priority selector */}
                <div
                  role="group"
                  aria-label={`Priority for Task ${index + 1}`}
                  className="flex items-center gap-1"
                >
                  {PRIORITIES.map((priority) => {
                    const isSelected = task.priority === priority;
                    const style = PRIORITY_BUTTON_STYLES[priority];
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => onUpdateTask(index, { priority })}
                        aria-pressed={isSelected}
                        className={`h-10 px-3 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected ? style.active : style.idle
                        }`}
                      >
                        {priority}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sort preference */}
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={sortByPriority}
            onChange={(e) => onSortByPriorityChange(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-blue-600 cursor-pointer"
          />
          <span>Order tasks automatically by priority (High to Low)</span>
        </label>

        {validationError && (
          <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
            {validationError}
          </p>
        )}

        <button
          type="submit"
          className="w-full h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
        >
          <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
          {hasGeneratedPlan ? 'Update Day Plan' : 'Generate Day Plan'}
        </button>
      </form>
    </section>
  );
}
