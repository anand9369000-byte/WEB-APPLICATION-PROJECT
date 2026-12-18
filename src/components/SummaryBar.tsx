import { ScheduleSummary } from '../types/planner';
import { formatDuration, formatHoursDecimal } from '../utils/schedule';

interface SummaryBarProps {
  summary: ScheduleSummary;
  hasGeneratedPlan: boolean;
}

export function SummaryBar({ summary, hasGeneratedPlan }: SummaryBarProps) {
  return (
    <section
      aria-label="Daily time summary"
      className="bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 grid grid-cols-1 sm:grid-cols-3"
    >
      <div className="p-5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Total Class Hours</span>
          <span className="text-xs font-semibold text-blue-700">Classes</span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatDuration(summary.totalClassMinutes)}
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            ({formatHoursDecimal(summary.totalClassMinutes)})
          </span>
        </div>
        <p className="text-xs text-slate-500">
          3 fixed college blocks · 8:40 AM – 3:40 PM
        </p>
      </div>

      <div className="p-5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Total Task Hours</span>
          <span className="text-xs font-semibold text-purple-700">Tasks</span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {hasGeneratedPlan ? formatDuration(summary.totalTaskMinutes) : '0m'}
          </span>
          {hasGeneratedPlan && (
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              ({formatHoursDecimal(summary.totalTaskMinutes)})
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 tabular-nums">
          {hasGeneratedPlan
            ? `${summary.completedCount} of ${summary.taskCount} tasks completed`
            : 'Pending generation · Enter up to 5 tasks'}
        </p>
      </div>

      <div className="p-5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Total Break Time</span>
          <span className="text-xs font-semibold text-emerald-700">Breaks</span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatDuration(summary.totalBreakMinutes)}
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            ({summary.totalBreakMinutes}m total)
          </span>
        </div>
        <p className="text-xs text-slate-500 tabular-nums">
          {summary.autoBreakMinutes > 0
            ? `${summary.fixedBreakMinutes}m college + ${summary.autoBreakMinutes}m auto breaks`
            : `${summary.fixedBreakMinutes}m college breaks`}
        </p>
      </div>
    </section>
  );
}
