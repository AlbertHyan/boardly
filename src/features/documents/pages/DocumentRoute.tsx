import { useParams } from "react-router";
import NotFoundPage from "@pages/NotFoundPage";
import TaskListPage from "@features/tasks/pages/TaskListPage.tsx";
import NotePage from "@features/notes/pages/NotePage.tsx";

export default function DocumentRoute({ boards, setBoards }) {
  const { boardId, itemId } = useParams();

  const board = boards.find((item) => item.id === boardId);

  if (!board) {
    return <NotFoundPage />;
  }

  const document = board.items.find((item) => item.id === itemId);

  if (!document) {
    return <NotFoundPage />;
  }

  switch (document.type) {
    case "task-list":
      return (
        <TaskListPage
          board={board}
          taskList={document}
          setBoards={setBoards}
        />
      );

    case "note":
      return (
        <NotePage
          board={board}
          note={document}
          setBoards={setBoards}
        />
      );

    default:
      return <NotFoundPage />;
  }
}
