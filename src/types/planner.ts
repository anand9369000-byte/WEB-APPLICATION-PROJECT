export type Priority = 'High' | 'Medium' | 'Low';

export type BlockType = 'Class' | 'Break' | 'Task';

export interface TaskInput {
  id: string;
  name: string;
  durationMinutes: number;
  priority: Priority;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  type: BlockType;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  priority?: Priority;
  taskId?: string;
  isFixed?: boolean;
  isAutoBreak?: boolean;
  subtitle?: string;
}

export interface ScheduleSummary {
  totalClassMinutes: number;
  totalTaskMinutes: number;
  totalBreakMinutes: number;
  fixedBreakMinutes: number;
  autoBreakMinutes: number;
  taskCount: number;
  completedCount: number;
}
