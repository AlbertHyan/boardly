import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { Dispatch, SetStateAction } from 'react';
import type { Board, NoteItem } from '@shared/types/board';


interface NotePageProps {
  board: Board;
  note: NoteItem;
  setBoards: Dispatch<SetStateAction<Board[]>>;
}

export default function NotePage({ board, note, setBoards }: NotePageProps) {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `${note.title} | Boardly`;
  }, [note.title]);

  function updateNote(changes: Partial<NoteItem>): void {
    setBoards((previousBoards) =>
      previousBoards.map((currentBoard) =>
        currentBoard.id !== board.id
          ? currentBoard
          : {
            ...currentBoard,
            items: currentBoard.items.map((item) =>
              item.type !== 'note' || item.id !== note.id
                ? item
                : {
                  ...item,
                  ...changes,
                }
            ),
          }
      )
    );
  }

  return (
    <main className="app-container flex flex-col gap-4">
      <button
        type="button"
        className="button--back self-start"
        onClick={() => navigate(`/boards/${board.id}`)}
      >
        <i className="fa-solid fa-arrow-left" aria-hidden="true" />
        <span>Back to project</span>
      </button>

      <input
        className="board-title-input input-style"
        type="text"
        maxLength={120}
        value={note.title}
        onChange={(event) =>
          updateNote({ title: event.target.value })
        }
        aria-label="Note title"
        placeholder="Note title"
      />

      <textarea
        className="card-composer__textarea min-h-96 w-full bg-white p-4"
        value={note.content}
        onChange={(event) =>
          updateNote({ content: event.target.value })
        }
        placeholder="Write your Markdown here..."
        aria-label="Markdown content"
      />
    </main>
  );
}
