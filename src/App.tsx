import { useEffect, useState } from 'react';
import { Navigate, Routes, Route, useParams } from 'react-router';

import HomePage from '@pages/HomePage';
import NotFoundPage from '@pages/NotFoundPage';
import Header from '@shared/components/Header.tsx';
import Boards from '@features/boards/components/Boards.tsx';
import RecentCards from '@features/tasks/components/RecentCards';
import BoardPage from '@features/boards/pages/BoardPage';
import DocumentRoute from '@features/documents/pages/DocumentRoute.tsx';

import { loadBoards, saveBoards } from '@shared/lib/boards';
import type { Board, BoardsStateProps } from '@shared/types/board';
import { DEFAULT_BOARDS } from '@shared/lib/defaultBoards';




/* function BoardRoute({ boards, setBoards }) {
  const { boardId } = useParams();

  const board = boards.find((item) => item.id === boardId);

  if (!board) {
    return <NotFoundPage />;
  }

  return (
    <BoardPage
      key={board.id}
      boardId={board.id}
      board={board}
      cards={board.items}
      setBoards={setBoards}
      boardTitle={board.title}
      onTitleChange={(newTitle) => {
        setBoards((previousBoards) =>
          previousBoards.map((item) =>
            item.id === board.id
              ? { ...item, title: newTitle }
              : item
          )
        );
      }}
    />
  );
} */


function BoardPageRoute({ boards, setBoards }: BoardsStateProps) {
  const { boardId } = useParams();

  const board = boards.find(
    (item) => item.id === boardId
  );

  if (!board) {
    return <NotFoundPage />;
  }

  return (
    <BoardPage
      board={board}
      setBoards={setBoards}
    />
  );
}


export default function App() {
  // Load boards from localStorage when the component mounts
  const [boards, setBoards] = useState<Board[]>(() => loadBoards(DEFAULT_BOARDS));
  // const [selectedBoardIndex, setSelectedBoardIndex] = useState(null);

  // Save boards to localStorage whenever they change
  useEffect(() => {
    saveBoards(boards);
  }, [boards]);

  // Confirmation before deletion
  const handleResetData = () => {
    const confirmed = window.confirm(
      "Danger Zone \nAre you sure you want to delete your data?"
    );

    if (!confirmed) return;  // Action cancelled.

    const confirmedAgain = window.confirm(
      "I understand and want to delete my data."
    );

    if (!confirmedAgain) return;

    // First, check if we can clear the storage.
    try {
      localStorage.removeItem('boardly:boards');
    } catch (error) {
      console.error("Failed to reset data:", error);
      window.alert("Could not reset the saved data.");
      return;
    }

    setBoards(loadBoards(DEFAULT_BOARDS));
  }

  return (
    <>
      <Header />

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/boards" replace />}
        />

        <Route
          path="/home"
          element={<HomePage />}
        />

        <Route
          path="/boards"
          element={
            <>
              <Boards
                boards={boards}
                setBoards={setBoards}
              />

              <RecentCards boards={boards} />

              <div className="m-8 text-center font-medium">
                <button
                  className="reset-btn"
                  onClick={handleResetData}
                >
                  Reset to default
                </button>
              </div>
            </>
          }
        />

        <Route
          path="/boards/:boardId"
          element={
            <BoardPageRoute
              boards={boards}
              setBoards={setBoards}
            />
          }
        />

        <Route
          path="/boards/:boardId/items/:itemId"
          element={
            <DocumentRoute
              boards={boards}
              setBoards={setBoards}
            />
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
