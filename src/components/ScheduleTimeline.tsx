import { Check, Clock, RotateCcw } from 'lucide-react';
import { BlockType, Priority, ScheduleBlock } from '../types/planner';
import {
  CLASSES_END_MINUTES,
  formatDuration,
  formatMinutesToTime,
  parseTimeToMinutes,
} from '../utils/schedule';

interface ScheduleTimelineProps {
  blocks: ScheduleBlock[];
  hasGeneratedPlan: boolean;
  startTime: string;
  activeFilter: 'All' | BlockType;
  completedTaskIds: Set<string>;
  onFilterChange: (filter: 'All' | BlockType) => void;
  onToggleTaskComplete: (taskId: string) => void;
  onResetEdit: () => void;
}

const PRIORITY_BADGE_CLASS: Record<Priority, string> = {
  High: 'bg-purple-100 text-purple-800 border-purple-200',
  Medium: 'bg-orange-100 text-orange-800 border-orange-200',
  Low: 'bg-amber-100 text-amber-800 border-amber-200',
};

function getBlockSurfaceClasses(block: ScheduleBlock, isCompleted: boolean): string {
  if (block.type === 'Class') {
    return 'bg-blue-50/75 border-blue-200 text-slate-900';
  }
  if (block.type === 'Break') {
    return 'bg-emerald-50/75 border-emerald-200 text-slate-900';
  }
  if (isCompleted) {
    return 'bg-slate-50 border-slate-200 text-slate-500';
  }
  if (block.priority === 'High') {
    return 'bg-purple-50/75 border-purple-200 text-slate-900';
  }
  if (block.priority === 'Medium') {
    return 'bg-orange-50/75 border-orange-200 text-slate-900';
  }
  return 'bg-amber-50/65 border-orange-200/80 text-slate-900';
}

function getBlockTypeTextClass(block: ScheduleBlock): string {
  if (block.type === 'Class') return 'text-blue-700';
  if (block.type === 'Break') return 'text-emerald-700';
  if (block.priority === 'High') return 'text-purple-700';
  return 'text-orange-700';
}

export function ScheduleTimeline({
  blocks,
  hasGeneratedPlan,
  startTime,
  activeFilter,
  completedTaskIds,
  onFilterChange,
  onToggleTaskComplete,
  onResetEdit,
}: ScheduleTimelineProps) {
  const filteredBlocks =
    activeFilter === 'All' ? blocks : blocks.filter((b) => b.type === activeFilter);

  const firstMinute = blocks.length > 0 ? blocks[0].startMinutes : 520;
  const lastMinute = blocks.length > 0 ? blocks[blocks.length - 1].endMinutes : CLASSES_END_MINUTES;
  const startMinutes = parseTimeToMinutes(startTime);
  const hasPostClassGap = hasGeneratedPlan && startMinutes > CLASSES_END_MINUTES;
  const postClassGapMinutes = startMinutes - CLASSES_END_MINUTES;

  const filterOptions: Array<'All' | BlockType> = ['All', 'Class', 'Task', 'Break'];

  return (
    <section
      aria-labelledby="schedule-timeline-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-5"
    >
      {/* Top Schedule Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="schedule-timeline-heading" className="text-lg font-semibold text-slate-900">
            Hour-by-Hour Day Schedule
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-mono tabular-nums">
            {formatMinutesToTime(firstMinute)} – {formatMinutesToTime(lastMinute)}
            <span className="mx-1.5 font-sans" aria-hidden="true">
              ·
            </span>
            <span className="font-sans">
              {hasGeneratedPlan
                ? 'Full day generated with smart breaks'
                : 'Default college timetable loaded'}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onResetEdit}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset / Edit Tasks
        </button>
      </div>

      {/* Filter & Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div
          role="tablist"
          aria-label="Filter schedule blocks"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print"
        >
          {filterOptions.map((option) => {
            const isActive = activeFilter === option;
            const label =
              option === 'All'
                ? 'All Blocks'
                : option === 'Class'
                  ? 'Classes'
                  : option === 'Task'
                    ? 'Tasks'
                    : 'Breaks';
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(option)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block" aria-hidden="true" />
            Classes
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block"
              aria-hidden="true"
            />
            Breaks
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-xs bg-purple-600 inline-block"
              aria-hidden="true"
            />
            Tasks (High)
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-xs bg-orange-500 inline-block"
              aria-hidden="true"
            />
            Tasks (Med/Low)
          </span>
        </div>
      </div>

      {/* Timeline List */}
      <div className="flex flex-col gap-3">
        {filteredBlocks.length === 0 ? (
          <div className="py-12 px-4 text-center border border-dashed border-slate-200 rounded-lg">
            <p className="text-sm font-medium text-slate-700">
              No {activeFilter.toLowerCase()} blocks scheduled yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {activeFilter === 'Task' && !hasGeneratedPlan
                ? 'Fill out your tasks on the left and click "Generate Day Plan" to schedule them.'
                : 'Switch back to All Blocks to see your full timetable.'}
            </p>
          </div>
        ) : (
          filteredBlocks.map((block, index) => {
            const isTask = block.type === 'Task';
            const isCompleted = Boolean(block.taskId && completedTaskIds.has(block.taskId));
            const surfaceClass = getBlockSurfaceClasses(block, isCompleted);
            const typeTextClass = getBlockTypeTextClass(block);

            // Show natural transition indicator right after Class Block 3 when tasks start later
            const showTransitionAfter =
              activeFilter === 'All' &&
              hasPostClassGap &&
              block.id === 'class-3' &&
              index < filteredBlocks.length - 1;

            return (
              <div key={block.id} className="flex flex-col gap-3">
                <div className="grid grid-cols-1 md:grid-cols-[152px_1fr] gap-2 md:gap-4 items-stretch">
                  {/* Time Column */}
                  <div className="flex md:flex-col justify-between md:justify-center md:text-right py-1 md:pr-2">
                    <span className="text-xs sm:text-sm font-mono font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {formatMinutesToTime(block.startMinutes)}
                    </span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
                      to {formatMinutesToTime(block.endMinutes)} ·{' '}
                      {formatDuration(block.durationMinutes)}
                    </span>
                  </div>

                  {/* Block Content */}
                  <div
                    className={`border rounded-lg px-4 py-3.5 transition-colors flex items-center justify-between gap-3 ${surfaceClass}`}
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      {isTask && block.taskId && (
                        <button
                          type="button"
                          onClick={() => onToggleTaskComplete(block.taskId!)}
                          aria-pressed={isCompleted}
                          aria-label={
                            isCompleted
                              ? `Mark ${block.title} as incomplete`
                              : `Mark ${block.title} as completed`
                          }
                          className="w-10 h-10 -m-2 flex items-center justify-center shrink-0 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 group"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                              isCompleted
                                ? 'bg-slate-800 border-slate-800 text-white'
                                : 'bg-white border-slate-300 group-hover:border-slate-500 text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                          </span>
                        </button>
                      )}

                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className={`text-xs font-semibold ${typeTextClass}`}>
                            {block.type}
                          </span>
                          <span className="text-xs text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <h3
                            className={`text-sm sm:text-base font-semibold transition-opacity ${
                              isCompleted
                                ? 'line-through text-slate-500 opacity-75'
                                : 'text-slate-900'
                            }`}
                          >
                            {block.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          {block.subtitle && <span>{block.subtitle}</span>}
                          {isCompleted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-slate-600">Completed</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Side Priority Badge or Duration */}
                    <div className="flex items-center gap-2 shrink-0">
                      {block.priority && (
                        <span
                          className={`px-2 py-0.5 text-xs font-medium border rounded-md whitespace-nowrap shrink-0 ${
                            isCompleted
                              ? 'bg-slate-100 text-slate-500 border-slate-200'
                              : PRIORITY_BADGE_CLASS[block.priority]
                          }`}
                        >
                          {block.priority} Priority
                        </span>
                      )}
                      {!block.priority && (
                        <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap hidden sm:inline">
                          {formatDuration(block.durationMinutes)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {showTransitionAfter && (
                  <div className="grid grid-cols-1 md:grid-cols-[152px_1fr] gap-2 md:gap-4 items-center">
                    <div className="hidden md:block text-right pr-2 text-xs font-mono text-slate-400 tabular-nums">
                      {formatDuration(postClassGapMinutes)} gap
                    </div>
                    <div className="px-4 py-2 border border-dashed border-slate-200 rounded-lg bg-slate-50/70 flex items-center gap-2 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>
                        Post-class transition ({formatMinutesToTime(CLASSES_END_MINUTES)} –{' '}
                        {formatMinutesToTime(startMinutes)})
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Pre-Generation Prompt Slot */}
        {!hasGeneratedPlan && activeFilter === 'All' && (
          <div className="grid grid-cols-1 md:grid-cols-[152px_1fr] gap-2 md:gap-4 items-stretch mt-1">
            <div className="flex md:flex-col justify-center md:text-right py-1 md:pr-2">
              <span className="text-xs sm:text-sm font-mono font-medium text-slate-500 tabular-nums">
                {formatMinutesToTime(startMinutes)}
              </span>
              <span className="text-xs text-slate-400">Onward</span>
            </div>
            <div className="border border-dashed border-slate-300 bg-slate-50/60 rounded-lg px-4 py-4 flex flex-col gap-1">
              <p className="text-sm font-medium text-slate-800">
                After-Class Task Window Ready
              </p>
              <p className="text-xs text-slate-500">
                Review or customize your 5 tasks, then click{' '}
                <strong className="font-semibold text-slate-700">Generate Day Plan</strong> to
                schedule them automatically starting at{' '}
                <span className="font-mono tabular-nums">{formatMinutesToTime(startMinutes)}</span>.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
