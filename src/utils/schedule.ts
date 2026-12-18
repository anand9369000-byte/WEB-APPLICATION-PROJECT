import { Priority, ScheduleBlock, ScheduleSummary, TaskInput } from '../types/planner';

export const CLASSES_END_MINUTES = 15 * 60 + 40; // 3:40 PM (940)
export const DEFAULT_START_TIME = '16:00'; // 4:00 PM
export const LONG_TASK_THRESHOLD_MINUTES = 60;
export const AUTO_BREAK_MINUTES = 15;

export const FIXED_COLLEGE_TIMETABLE: ScheduleBlock[] = [
  {
    id: 'class-1',
    title: 'Class Block 1',
    type: 'Class',
    startMinutes: 8 * 60 + 40, // 8:40 AM
    endMinutes: 10 * 60 + 40, // 10:40 AM
    durationMinutes: 120,
    isFixed: true,
    subtitle: 'Morning lecture session',
  },
  {
    id: 'break-short',
    title: 'Short Break',
    type: 'Break',
    startMinutes: 10 * 60 + 40, // 10:40 AM
    endMinutes: 10 * 60 + 55, // 10:55 AM
    durationMinutes: 15,
    isFixed: true,
    subtitle: 'College mid-morning break',
  },
  {
    id: 'class-2',
    title: 'Class Block 2',
    type: 'Class',
    startMinutes: 10 * 60 + 55, // 10:55 AM
    endMinutes: 12 * 60 + 55, // 12:55 PM
    durationMinutes: 120,
    isFixed: true,
    subtitle: 'Midday lecture session',
  },
  {
    id: 'break-lunch',
    title: 'Lunch Break',
    type: 'Break',
    startMinutes: 12 * 60 + 55, // 12:55 PM
    endMinutes: 13 * 60 + 40, // 1:40 PM
    durationMinutes: 45,
    isFixed: true,
    subtitle: 'Campus lunch & midday rest',
  },
  {
    id: 'class-3',
    title: 'Class Block 3',
    type: 'Class',
    startMinutes: 13 * 60 + 40, // 1:40 PM
    endMinutes: 15 * 60 + 40, // 3:40 PM
    durationMinutes: 120,
    isFixed: true,
    subtitle: 'Afternoon lecture session',
  },
];

export const DEFAULT_TASKS: TaskInput[] = [
  {
    id: 'task-1',
    name: 'Calculus Problem Set',
    durationMinutes: 75,
    priority: 'High',
  },
  {
    id: 'task-2',
    name: 'Algorithms Lab Report',
    durationMinutes: 60,
    priority: 'High',
  },
  {
    id: 'task-3',
    name: 'Read Biology Chapter 7',
    durationMinutes: 45,
    priority: 'Medium',
  },
  {
    id: 'task-4',
    name: 'Review Lecture Flashcards',
    durationMinutes: 30,
    priority: 'Medium',
  },
  {
    id: 'task-5',
    name: 'Organize Study Notes',
    durationMinutes: 30,
    priority: 'Low',
  },
];

export function createEmptyTasks(): TaskInput[] {
  return Array.from({ length: 5 }, (_, index) => ({
    id: `task-${index + 1}`,
    name: '',
    durationMinutes: 45,
    priority: index < 2 ? 'High' : index < 4 ? 'Medium' : 'Low',
  }));
}

export function parseTimeToMinutes(time24: string): number {
  const [hoursStr, minsStr] = time24.split(':');
  const hours = Number(hoursStr);
  const mins = Number(minsStr);
  if (Number.isNaN(hours) || Number.isNaN(mins)) {
    return 16 * 60;
  }
  return hours * 60 + mins;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const isNextDay = totalMinutes >= 1440;
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedMins = mins.toString().padStart(2, '0');
  return `${hours12}:${paddedMins} ${period}${isNextDay ? ' (+1d)' : ''}`;
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h 00m`;
  return `${hrs}h ${mins.toString().padStart(2, '0')}m`;
}

export function formatHoursDecimal(minutes: number): string {
  return `${(minutes / 60).toFixed(1)} hrs`;
}

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function generateDaySchedule(
  tasks: TaskInput[],
  startTime24: string,
  sortByPriority: boolean,
  includeTasks: boolean
): ScheduleBlock[] {
  const blocks: ScheduleBlock[] = [...FIXED_COLLEGE_TIMETABLE];

  if (!includeTasks) {
    return blocks;
  }

  const validTasks = tasks
    .filter((t) => t.name.trim().length > 0 && t.durationMinutes > 0)
    .map((t, originalIndex) => ({ ...t, originalIndex }));

  if (validTasks.length === 0) {
    return blocks;
  }

  const orderedTasks = sortByPriority
    ? [...validTasks].sort((a, b) => {
        const diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        return diff !== 0 ? diff : a.originalIndex - b.originalIndex;
      })
    : validTasks;

  const requestedStart = parseTimeToMinutes(startTime24);
  let cursor = Math.max(requestedStart, CLASSES_END_MINUTES);

  orderedTasks.forEach((task, index) => {
    const startMinutes = cursor;
    const endMinutes = startMinutes + task.durationMinutes;

    blocks.push({
      id: `scheduled-${task.id}`,
      taskId: task.id,
      title: task.name.trim(),
      type: 'Task',
      priority: task.priority,
      startMinutes,
      endMinutes,
      durationMinutes: task.durationMinutes,
      isFixed: false,
      subtitle: `${task.priority} priority focus block`,
    });

    cursor = endMinutes;

    const isLongTask = task.durationMinutes >= LONG_TASK_THRESHOLD_MINUTES;
    const hasNextTask = index < orderedTasks.length - 1;

    if (isLongTask && hasNextTask) {
      blocks.push({
        id: `auto-break-after-${task.id}`,
        title: 'Recharge Break',
        type: 'Break',
        startMinutes: cursor,
        endMinutes: cursor + AUTO_BREAK_MINUTES,
        durationMinutes: AUTO_BREAK_MINUTES,
        isFixed: false,
        isAutoBreak: true,
        subtitle: `Auto-added after ${task.durationMinutes}m task`,
      });
      cursor += AUTO_BREAK_MINUTES;
    }
  });

  return blocks;
}

export function calculateScheduleSummary(
  blocks: ScheduleBlock[],
  completedTaskIds: Set<string>
): ScheduleSummary {
  let totalClassMinutes = 0;
  let totalTaskMinutes = 0;
  let fixedBreakMinutes = 0;
  let autoBreakMinutes = 0;
  let taskCount = 0;
  let completedCount = 0;

  for (const block of blocks) {
    if (block.type === 'Class') {
      totalClassMinutes += block.durationMinutes;
    } else if (block.type === 'Break') {
      if (block.isAutoBreak) {
        autoBreakMinutes += block.durationMinutes;
      } else {
        fixedBreakMinutes += block.durationMinutes;
      }
    } else if (block.type === 'Task') {
      totalTaskMinutes += block.durationMinutes;
      taskCount += 1;
      if (block.taskId && completedTaskIds.has(block.taskId)) {
        completedCount += 1;
      }
    }
  }

  return {
    totalClassMinutes,
    totalTaskMinutes,
    totalBreakMinutes: fixedBreakMinutes + autoBreakMinutes,
    fixedBreakMinutes,
    autoBreakMinutes,
    taskCount,
    completedCount,
  };
}
