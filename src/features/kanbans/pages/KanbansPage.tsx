import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";

import { useDebounce } from "@shared/hooks/useDebounce";

import type { BoardsStateProps } from "@shared/types/board";


export default function KanbansPage({ boards, setBoards }: BoardsStateProps) {
  const { boardId } = useParams();

  // Modal useStates
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearch = useDebounce(searchTerm, 400);
  const isSearchActive = debouncedSearch.trim().length > 0;

  const isTitleValid = newTitle.trim().length > 0;

  // Get Kanbans from all Boards or a specific Board
  const kanbans = useMemo(() => {
    const selectedBoards = boardId
      ? boards.filter((board) => board.id === boardId)
      : boards;

    return selectedBoards.flatMap((board) =>
      (board.kanbans ?? []).map((kanban) => ({
        ...kanban,
        boardId: board.id,
        boardTitle: board.title,
      }))
    );
  }, [boards, boardId]);

  // Search
  const filteredKanbans = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    if (!query) return kanbans;

    return kanbans.filter((kanban) =>
      kanban.title.toLowerCase().includes(query)
    );
  }, [kanbans, debouncedSearch]);

  useEffect(() => {
    document.title = `Kanbans [ ${kanbans.length} ] | Boardly`;
  }, [kanbans.length]);

  return (
    <main>
      <section>
        <div className="app-container flex flex-col gap-8">

          <div className="flex flex-col gap-4">
            <h2 className="font-press-start">Your Kanbans {kanbans.length}</h2>

            <div className="relative flex items-center">
              <i className="fa-solid fa-magnifying-glass absolute ml-3 text-sm text-gray-500 select-none"></i>
              <input
                type="search"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search Kanban..."
                className="w-full md:w-[50%] pl-9 pr-2 py-1 bg-[#E3E9F2] rounded-lg font-shantell"
                id="search-input"
              />
            </div>
          </div>

          {/* Kanban Cards */}

          <div>
            {filteredKanbans.map((kanban) => (
              <div key={kanban.id}>
                {kanban.title}
              </div>
            ))}
          </div>

        </div>
      </section>
    </main>
  );
}