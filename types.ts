export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  subtasks?: Todo[]; // For AI generated breakdowns
}

export interface TodoErrors {
  text?: string;
}

export enum FilterType {
  ALL = 'ALL',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED'
}