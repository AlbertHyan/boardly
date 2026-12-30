export interface Kanban {
  id: string;
  title: string;
  description?: string;
  columns: KanbanColumn[];
  cards: KanbanCard[];
  createdAt: number;
  updatedAt: number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  position: number;
}

/*
For example:

const DEFAULT_COLUMNS: KanbanColumn[] = [
  {
    id: "todo",
    title: "To Do",
    color: "#94a3b8",
    position: 0,
  },
  {
    id: "in-progress",
    title: "In Progress",
    color: "#3b82f6",
    position: 1,
  },
  {
    id: "done",
    title: "Done",
    color: "#22c55e",
    position: 2,
  },
];
*/

export type KanbanCard =
  | {
    id: string;
    type: "epic";
    title: string;
    description?: string;
    documentId?: string;
    columnId: string;
    position: number;
  }
  | {
    id: string;
    type: "task";
    title: string;
    columnId: string;
    position: number;
    source: {
      type: "task";
      taskListId: string;
      taskId: string;
    };
  }
  | {
    id: string;
    type: "sub-task";
    title: string;
    columnId: string;
    position: number;
    source: {
      type: "sub-task";
      taskListId: string;
      taskId: string;
      subTaskId: string;
    };
  }
  | {
    id: string;
    type: "task-group";
    title: string;
    columnId: string;
    position: number;
    source: {
      type: "task-list";
      taskListId: string;
    };
  };
