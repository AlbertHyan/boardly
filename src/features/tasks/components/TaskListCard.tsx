import { Link } from "react-router";

import type { TaskListItem } from "@shared/types/board";

interface TaskListCardProps {
  taskList: TaskListItem;
  boardId: string;
}

export default function TaskListCard({ taskList, boardId }: TaskListCardProps) {
  const totalTasks = taskList.tasks.length;

  return (
    <Link
      to={`/boards/${boardId}/items/${taskList.id}`}
      className="block h-full rounded-xl border-2 border-[#5792FA] bg-white p-4 transition-colors hover:bg-gray-50 hover:border-[#3b67b3] bg-linear-to-bl from-[#5792FA25] to-white"
    >
      <article className="flex flex-col gap-3 h-full">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex-center size-8 bg-white text-[#5792FA] border-2 border-[#5792FA75] rounded-lg"
              aria-hidden="true"
            >
              <i className="fa-solid fa-list-check" />
            </div>

            <h3 className="font-medium truncate">
              {taskList.title || "Untitled Task List"}
            </h3>
          </div>

          <button type="button" className="flex-center size-8 rounded-full cursor-pointer transition-colors hover:bg-[#5792FA25]"
            aria-hidden="true"
          >
            <i className="fa-solid fa-ellipsis-vertical"></i>
          </button>
        </header>

        <p className="text-sm text-gray-500">
          {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
        </p>

        <ul className="flex flex-col gap-1 font-shantell">
          {taskList.tasks.slice(0, 2).map((task) => (
            <li key={task.id} className="text-sm text-gray-600 truncate border-b border-gray-200 pb-1">
              {task.text}
            </li>
          ))}

          {totalTasks > 2 && (
            <li className="text-xs text-gray-400 italic">
              +{totalTasks - 2} more...
            </li>
          )}
        </ul>


        <footer className="text-xs text-gray-400 mt-auto">
          <span className="bg-gray-100 py-0.5 px-1 rounded-sm">Task list</span>
        </footer>
      </article>
    </Link>
  );
}
