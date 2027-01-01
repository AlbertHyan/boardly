import type { 
  Board, 
  BoardItem, 
  NoteItem, 
  Task, 
  TaskListItem 
} from "@shared/types/board";

import type {
  Kanban,
  KanbanCard,
  KanbanColumn,
} from "@features/kanbans/types/kanban";


const STORAGE_KEY = 'boardly:boards';

interface LegacyBoard extends Omit<Partial<Board>, 'items'> {
  todos?: unknown[];
  items?: unknown[];
}

function createId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// --- Normalize task ---
function normalizeTask(task: unknown): Task {
  if (!task || typeof task !== 'object' || Array.isArray(task)) {
    return {
      id: createId(),
      text: '',
      color: '#76ce1250',
      date: '',
      currentTime: Date.now(),
      completed: false,
    };
  }

  const source = task as Partial<Task>;

  return {
    id: source.id || createId(),
    text: typeof source.text === 'string' ? source.text : '',
    color: typeof source.color === 'string' ? source.color : '#76ce1250',
    date: typeof source.date === 'string' ? source.date : '',
    currentTime:
      typeof source.currentTime === 'number'
        ? source.currentTime
        : Date.now(),
    completed: typeof source.completed === 'boolean'
      ? source.completed
      : false,
  };
}

// --- Normalize board item ---
function normalizeItem(item: unknown): BoardItem | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return null;
  }

  const source = item as Record<string, unknown>;

  if (source.type === 'task-list') {
    const taskList: TaskListItem = {
      id: typeof source.id === 'string' && source.id
        ? source.id
        : createId(),

      type: 'task-list',

      title: typeof source.title === 'string' && source.title.trim()
        ? source.title
        : 'Untitled task list',

      tasks: Array.isArray(source.tasks)
        ? source.tasks.map(normalizeTask)
        : [],
    };

    return taskList;
  }

  if (source.type === 'note') {
    const note: NoteItem = {
      id: typeof source.id === 'string' && source.id
        ? source.id
        : createId(),

      type: 'note',

      title: typeof source.title === 'string' && source.title.trim()
        ? source.title
        : 'Untitled note',

      content: typeof source.content === 'string'
        ? source.content
        : '',
    };

    return note;
  }

  return null;
}

// Migrate legacy todos
function migrateLegacyTodos(board: LegacyBoard): BoardItem[] {
  if (!Array.isArray(board.todos) || board.todos.length === 0) {
    return [];
  }

  return [
    {
      id: createId(),
      type: 'task-list',
      title: 'Tasks',
      tasks: board.todos.map(normalizeTask),
    },
  ];
}


// --- Normalize kanbans ---

function normalizeKanbanColumn(column: unknown): KanbanColumn | null {
  if (!column || typeof column !== 'object' || Array.isArray(column)) {
    return null;
  }

  const source = column as Record<string, unknown>;

  return {
    id:
      typeof source.id === 'string' && source.id
        ? source.id
        : createId(),

    title:
      typeof source.title === 'string' && source.title.trim()
        ? source.title
        : 'Untitled column',

    color:
      typeof source.color === 'string'
        ? source.color
        : '#94a3b8',

    position:
      typeof source.position === 'number'
        ? source.position
        : 0,
  };
}

function normalizeKanbanCard(card: unknown): KanbanCard | null {
  if (!card || typeof card !== 'object' || Array.isArray(card)) {
    return null;
  }

  const source = card as Record<string, unknown>;

  const id =
    typeof source.id === 'string' && source.id
      ? source.id
      : createId();

  const title =
    typeof source.title === 'string' && source.title.trim()
      ? source.title
      : 'Untitled card';

  const columnId =
    typeof source.columnId === 'string'
      ? source.columnId
      : '';

  const position =
    typeof source.position === 'number'
      ? source.position
      : 0;

  if (source.type === 'epic') {
    return {
      id,
      type: 'epic',
      title,
      description:
        typeof source.description === 'string'
          ? source.description
          : undefined,
      documentId:
        typeof source.documentId === 'string'
          ? source.documentId
          : undefined,
      columnId,
      position,
    };
  }

  if (
    source.type === 'task' ||
    source.type === 'sub-task' ||
    source.type === 'task-group'
  ) {
    if (
      !source.source ||
      typeof source.source !== 'object' ||
      Array.isArray(source.source)
    ) {
      return null;
    }

    const reference = source.source as Record<string, unknown>;

    if (source.type === 'task') {
      if (
        reference.type !== 'task' ||
        typeof reference.taskListId !== 'string' ||
        typeof reference.taskId !== 'string'
      ) {
        return null;
      }

      return {
        id,
        type: 'task',
        title,
        columnId,
        position,
        source: {
          type: 'task',
          taskListId: reference.taskListId,
          taskId: reference.taskId,
        },
      };
    }

    if (source.type === 'sub-task') {
      if (
        reference.type !== 'sub-task' ||
        typeof reference.taskListId !== 'string' ||
        typeof reference.taskId !== 'string' ||
        typeof reference.subTaskId !== 'string'
      ) {
        return null;
      }

      return {
        id,
        type: 'sub-task',
        title,
        columnId,
        position,
        source: {
          type: 'sub-task',
          taskListId: reference.taskListId,
          taskId: reference.taskId,
          subTaskId: reference.subTaskId,
        },
      };
    }

    if (
      reference.type !== 'task-list' ||
      typeof reference.taskListId !== 'string'
    ) {
      return null;
    }

    return {
      id,
      type: 'task-group',
      title,
      columnId,
      position,
      source: {
        type: 'task-list',
        taskListId: reference.taskListId,
      },
    };
  }

  return null;
}

function normalizeKanban(kanban: unknown): Kanban | null {
  if (!kanban || typeof kanban !== 'object' || Array.isArray(kanban)) {
    return null;
  }

  const source = kanban as Record<string, unknown>;

  const now = Date.now();

  return {
    id:
      typeof source.id === 'string' && source.id
        ? source.id
        : createId(),

    title:
      typeof source.title === 'string' && source.title.trim()
        ? source.title
        : 'Untitled Kanban',

    description:
      typeof source.description === 'string'
        ? source.description
        : undefined,

    columns: Array.isArray(source.columns)
      ? source.columns
          .map(normalizeKanbanColumn)
          .filter((column): column is KanbanColumn => column !== null)
      : [],

    cards: Array.isArray(source.cards)
      ? source.cards
          .map(normalizeKanbanCard)
          .filter((card): card is KanbanCard => card !== null)
      : [],

    createdAt:
      typeof source.createdAt === 'number'
        ? source.createdAt
        : now,

    updatedAt:
      typeof source.updatedAt === 'number'
        ? source.updatedAt
        : now,
  };
}


// --- Normalize boards ---

export function normalizeBoards(boards: unknown): Board[] {
  if (!Array.isArray(boards)) {
    return [];
  }

  return boards
    .filter(
      (board): board is LegacyBoard =>
        board !== null &&
        typeof board === 'object' &&
        !Array.isArray(board)
    )
    .map((board): Board => {
      const sourceItems = Array.isArray(board.items)
        ? board.items
        : migrateLegacyTodos(board);

      return {
        id: typeof board.id === 'string' && board.id
          ? board.id
          : createId(),

        title: typeof board.title === 'string' && board.title.trim()
          ? board.title
          : 'Untitled board',

        color: typeof board.color === 'string'
          ? board.color
          : '#76ce12',

        items: sourceItems
          .map(normalizeItem)
          .filter((item): item is BoardItem => item !== null),

        kanbans: Array.isArray(board.kanbans)
          ? board.kanbans
            .map(normalizeKanban)
            .filter((kanban): kanban is Kanban => kanban !== null)
          : [],
      };
    });
}


// Load boards
export function loadBoards(fallbackBoards: Board[]): Board[] {
  try {
    const storedBoards = localStorage.getItem(STORAGE_KEY);

    if (storedBoards === null) {
      return normalizeBoards(fallbackBoards);
    }

    const parsedBoards: unknown = JSON.parse(storedBoards);

    if (!Array.isArray(parsedBoards)) {
      return normalizeBoards(fallbackBoards);
    }

    return normalizeBoards(parsedBoards);
  } catch (error) {
    console.error('Failed to load boards:', error);
    return normalizeBoards(fallbackBoards);
  }
}

// Save boards
export function saveBoards(boards: Board[]): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(normalizeBoards(boards))
    );

    return true;
  } catch (error) {
    console.error('Failed to save boards:', error);
    return false;
  }
}

// Create board
export function createBoard(title: string, color: string): Board {
  return {
    id: createId(),
    title,
    color,
    items: [],
    kanbans: [],
  };
}

// Create task list
export function createTaskList(title = 'Untitled task list'): TaskListItem {
  return {
    id: createId(),
    type: 'task-list',
    title,
    tasks: [],
  };
}

// Create note
export function createNote(title = 'Untitled note'): NoteItem {
  return {
    id: createId(),
    type: 'note',
    title,
    content: '',
  };
}
