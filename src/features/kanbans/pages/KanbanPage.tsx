import { useDebounce } from "@shared/hooks/useDebounce";
import { useEffect, useState } from "react";


export default function KanbanPage() {
  // Modal useStates
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearch = useDebounce(searchTerm, 400);
  const isSearchActive = debouncedSearch.trim().length > 0;

  const isTitleValid = newTitle.trim().length > 0;

  const kanbans = [];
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
                placeholder="Search Board..."
                className="w-full md:w-[50%] pl-9 pr-2 py-1 bg-[#E3E9F2] rounded-lg font-shantell"
                id="search-input"
              />
            </div>
          </div>

          {/* Kanban Cards */}

        </div>
      </section>
    </main>
  );
}
