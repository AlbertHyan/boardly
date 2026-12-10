import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createBoard } from '@shared/lib/boards.ts';
import { useDebounce } from '@shared/hooks/useDebounce';

import type { DragEvent } from 'react';
import type { BoardsStateProps } from '@shared/types/board';

import { motion, type Variants } from "motion/react";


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
  // Modal useStates
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearch = useDebounce(searchTerm, 400);

  const boardsList = boards
    .map((board, originalIndex) => ({ board, originalIndex }))
    .filter(({ board }) =>
      board.title.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

  // document.title = `Boards [ ${boards.length} ] | Boardly`;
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
    // Prototype - hsl(88, 84, 44);
    const randomNumber = Math.floor(Math.random() * 359);
    return hslToHex(randomNumber, 84, 44);
  }

  function handleAddBoard(): void {
    // const newBoard = {
    //   title: `Board ${boards.length + 1}`,
    //   color: getRandomBoardColor(),  // color default by #76ce12
    //   todos: []
    // }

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
    if (newTitle && newTitle.length <= 42) {
      setBoards(prevBoards =>
        prevBoards.map((board, i) => i === index
          ? { ...board, title: newTitle, color: newColor }
          : board
        )
      );

      setEditIndex(null);
    } else {
      alert("Title must be 42 characters or less.");
    }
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
  const [isDragging, setIsDragging] = useState<boolean>(false);  // state for .dragging class

  const handleDragStart = (index: number): void => {
    setDraggedBoardIndex(index);
    setIsDragging(true); // Начало перетаскивания
  };

  const handleDragEnd = (): void => {
    setIsDragging(false); // Завершение перетаскивания 
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault(); // позволяет перемещать элементы над другими
  };

  const handleDrop = (index: number): void => {
    if (draggedBoardIndex === null || draggedBoardIndex === index) return;

    // Создаем новый порядок карточек после перетаскивания
    const updatedBoards = [...boards];
    const draggedBoard = updatedBoards.splice(draggedBoardIndex, 1)[0];

    if (!draggedBoard) return;

    updatedBoards.splice(index, 0, draggedBoard);

    setBoards(updatedBoards);
    setDraggedBoardIndex(null); // сброс индекса после перетаскивания
    setIsDragging(false); // Сброс состояния после перетаскивания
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

        <motion.div 
          className="boards-grid"
          variants={gridVariants}
          initial="hidden"
          animate="visible"
        >
          {boardsList.map(({ board, originalIndex }) => (
            <motion.div className={`board-card ${isDragging && draggedBoardIndex === originalIndex ? "dragging" : ""}`}
              key={board.id}
              style={{ backgroundColor: board.color || "#76ce12" }}
              draggable="true"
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

          <motion.div 
            className="board-card board-card--add"
            onClick={() => { handleAddBoard() }}
            variants={cardVariants}
          >
            <i className="fa-solid fa-plus"></i>
          </motion.div>
        </motion.div>


        {editIndex !== null && (
          <div className="modal-backdrop">
            <div className="board-edit-modal">
              <div className="board-edit-modal__row">
                <input
                  id="board-edit-modal-color-input"
                  className="board-edit-modal__color-input"
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                />
                <button className="close-modal-button bg-gray-200" onClick={handleCloseModal}>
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
                <button className="board-edit-modal__save-button bg-gray-200"
                  onClick={() => handleSaveEdit(editIndex)}
                  style={newTitle
                    ? { pointerEvents: 'initial', opacity: 1 }
                    : { pointerEvents: 'none', opacity: .5 }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
