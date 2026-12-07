import { Link } from "react-router";

import type { NoteItem } from "@shared/types/board";
import { useState } from "react";

interface NoteCardProps {
  note: NoteItem;
  boardId: string;
}


export default function NoteCard({ note, boardId }: NoteCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const handleMenuClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMenuOpen(prev => !prev);
  };

  return (
    <Link
      to={`/boards/${boardId}/items/${note.id}`}
      className="block h-full p-4 bg-white border-2 border-[#B3702E] rounded-xl transition-colors hover:bg-gray-50 hover:border-[#754311] bg-linear-to-bl from-[#B3702E25] to-white"
    >
      <article className="flex flex-col gap-3 h-full">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex-center size-8 bg-white text-[#B3702E] border-2 border-[#B3702E75] rounded-lg"
              aria-hidden="true"
            >
              <i className="fa-solid fa-file-lines" />
            </div>

            <h3 className="font-medium truncate">
              {note.title || "Untitled Note"}
            </h3>
          </div>

          <div className="relative">
            <button type="button"
              onClick={handleMenuClick}
              className="flex-center size-8 rounded-full cursor-pointer transition-colors hover:bg-[#B3702E25]"
              aria-hidden="true"
            >
              <i className="fa-solid fa-ellipsis-vertical"></i>
            </button>

            {/* Popup menu */}
            {isMenuOpen && (
              <div
                className="absolute left-0 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-10 cursor-default animate-google-menu"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <button
                  type="button"
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 cursor-pointer"
                  onClick={() => {
                    setIsMenuOpen(false);
                  }}
                >
                  <i className="fa-solid fa-pen"></i> Edit
                </button>
                <button
                  type="button"
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                  onClick={() => {
                    setIsMenuOpen(false);
                  }}
                >
                  <i className="fa-solid fa-trash"></i> Delete
                </button>
              </div>
            )}
          </div>
        </header>

        <p className="text-sm text-gray-500 line-clamp-5 font-shantell whitespace-pre-wrap">
          {note.content || "Empty note"}
        </p>

        <footer className="text-xs text-gray-400 mt-auto">
          <span className="bg-gray-100 py-0.5 px-1 rounded-sm">Markdown note</span>
        </footer>
      </article>
    </Link>
  );
}
