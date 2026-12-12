import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createBoard } from '@shared/lib/boards.ts';
import { useDebounce } from '@shared/hooks/useDebounce';

import type { DragEvent } from 'react';
import type { BoardsStateProps } from '@shared/types/board';

import { AnimatePresence, motion, type Variants } from "motion/react";


const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: "easeOut",
    },
  },
};


export default function Boards({ boards, setBoards }: BoardsStateProps) {
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  
  const debouncedSearch = useDebounce(searchTerm, 400);
  const isSearchActive = debouncedSearch.trim().length > 0;

  const isTitleValid = newTitle.trim().length > 0;

  const boardsList = boards
    .map((board, originalIndex) => ({ board, originalIndex }))
    .filter(({ board }) =>
      board.title.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

  useEffect(() => {
    document.title = `Boards [ ${boards.length} ] | Boardly`;
  }, [boards.length]);

  function hslToHex(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;

    const a = s * Math.min(l, 1 - l);
    const f = (n: number): string => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0'); // converting to 2-digit HEX
    };

    return `#${f(0)}${f(8)}${f(4)}`;
  }

  function getRandomBoardColor(): string {
    const randomNumber = Math.floor(Math.random() * 359);
    return hslToHex(randomNumber, 84, 44);
  }

  function handleAddBoard(): void {
    const newBoard = createBoard(
      `Board ${boards.length + 1}`,
      getRandomBoardColor()
    );

    setBoards(prevBoards => [...prevBoards, newBoard]);
  }

  function handleEditBoard(index: number): void {
    const board = boards[index];

    if (!board) return;

    setEditIndex(index);
    setNewTitle(board.title);
    setNewColor(board.color || "#76ce12");
  }

  function handleSaveEdit(index: number): void {
    const trimmedTitle = newTitle.trim().replace(/\s+/g, " ");

    if (!trimmedTitle || trimmedTitle.length > 42) {
      alert("Title must be 42 characters or less.");
      return;
    }

    setBoards(prevBoards =>
      prevBoards.map((board, i) => i === index
        ? { ...board, title: trimmedTitle, color: newColor }
        : board
      )
    );

    setEditIndex(null);
  }

  function handleCloseModal(): void {
    setEditIndex(null);
  }

  function handleDeleteBoard(index: number): void {
    setBoards(prevBoards =>
      prevBoards.filter((_, i) => i !== index)
    );
  }


  /*======== DRAG AND DROP ========*/
  const [draggedBoardIndex, setDraggedBoardIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleDragStart = (index: number): void => {
    if (isSearchActive) return;
    setDraggedBoardIndex(index);
    setIsDragging(true);
  };

  const handleDragEnd = (): void => {
    setIsDragging(false);
    setDraggedBoardIndex(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>): void => {
    if (isSearchActive) return;
    e.preventDefault();
  };

  const handleDrop = (index: number): void => {
    if (isSearchActive) return;
    if (draggedBoardIndex === null || draggedBoardIndex === index) return;

    const updatedBoards = [...boards];
    const draggedBoard = updatedBoards.splice(draggedBoardIndex, 1)[0];

    if (!draggedBoard) return;

    updatedBoards.splice(index, 0, draggedBoard);

    setBoards(updatedBoards);
    setDraggedBoardIndex(null);
    setIsDragging(false);
  };

  return (
    <section>
      <div className="app-container flex flex-col gap-8">

        <div className="flex flex-col gap-4">
          <h2 className="font-press-start">Your Boards {boards.length}</h2>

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


        {boardsList.length === 0 ? (
          <motion.div 
            key={isSearchActive ? "empty-search" : "empty-boards"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex flex-col items-center justify-center gap-3 py-12 mb-8 bg-gray-300 rounded-lg text-center"
          >
            {isSearchActive ? (
              <>
                <p className="text-gray-600">
                  No results found for "{debouncedSearch}".
                </p>
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="px-4 py-2 rounded-lg bg-[#E3E9F2] font-medium cursor-pointer transition-colors hover:bg-gray-100"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-gray-600">You don't have any boards yet.</p>
                <button
                  type="button"
                  onClick={handleAddBoard}
                  className="px-4 py-2 rounded-lg bg-[#76ce12] text-white font-medium cursor-pointer transition-colors hover:bg-green-400"
                >
                  Create board
                </button>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div 
            className="boards-grid"
            variants={gridVariants}
            initial="hidden"
            animate="visible"
          >
            {boardsList.map(({ board, originalIndex }) => (
              <motion.div 
                key={board.id}
                className={`board-card ${!isSearchActive && isDragging && draggedBoardIndex === originalIndex ? "dragging scale-90 opacity-50!" : ""}`}
                style={{ backgroundColor: board.color || "#76ce12" }}
                draggable={!isSearchActive}
                onDragStart={() => handleDragStart(originalIndex)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(originalIndex)}
                onDragEnd={handleDragEnd}
                variants={cardVariants}
              >
                <Link to={`/boards/${board.id}`} className="board-card__link" draggable={false}>
                  <h3 className="board-card__title font-medium">
                    {board.title || "No Title"}
                  </h3>
                </Link>

                <button type="button" aria-label="Edit board" className="board-card__action--edit"
                  onClick={() => { handleEditBoard(originalIndex) }}>
                  <i className="fa-solid fa-pen-to-square"></i>
                </button>

                <button type="button" aria-label="Delete board" className="board-card__action--delete"
                  onClick={() => { handleDeleteBoard(originalIndex) }}>
                  <i className="fa-regular fa-trash-can"></i>
                </button>
              </motion.div>
            ))}

            {!isSearchActive && (
              <motion.div 
                className="board-card board-card--add"
                onClick={() => { handleAddBoard() }}
                variants={cardVariants}
              >
                <i className="fa-solid fa-plus"></i>
              </motion.div>
            )}
          </motion.div>
        )}

        <AnimatePresence>
          {editIndex !== null && (
            <motion.div 
              key="board-edit-modal-backdrop"
              className="modal-backdrop" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <motion.div 
                key="board-edit-modal-card"
                className="board-edit-modal" 
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <div className="board-edit-modal__row">
                  <input
                    id="board-edit-modal-color-input"
                    className="board-edit-modal__color-input"
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                  />
                  <button type="button" className="close-modal-button bg-gray-200" onClick={handleCloseModal}>
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
                <input
                  id="board-edit-modal-title-input"
                  className="board-edit-modal__title-input px-4 py-2 bg-[#E3E9F2] w-full"
                  maxLength={42}
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Enter new title"
                />
                <div className="board-edit-modal__row font-medium">
                  <span
                    style={newTitle.length >= 42
                      ? { color: "red" }
                      : { color: "#1f2023" }}
                  >
                    {newTitle.length}/42
                  </span>
                  <button 
                    type="button" 
                    disabled={!isTitleValid}
                    className="board-edit-modal__save-button bg-gray-200"
                    onClick={() => {
                      if (!isTitleValid) return;
                      handleSaveEdit(editIndex);
                    }}
                    style={isTitleValid
                      ? { pointerEvents: 'initial', opacity: 1 }
                      : { pointerEvents: 'none', opacity: .5 }}
                  >
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
