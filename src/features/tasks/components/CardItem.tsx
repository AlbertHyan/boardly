import type { ReactNode } from "react";
import type { Task } from "@shared/types/board";

interface CardItemProps {
  children: ReactNode;
  index: number;
  card: Task;
  moveCardUp: (index: number) => void;
  moveCardDown: (index: number) => void;
  handleEditCard: (index: number) => void;
  handleDeleteCard: (index: number) => void;
}


export default function CardItem({
  children, // task card
  index,
  moveCardUp,
  moveCardDown,
  handleEditCard,
  handleDeleteCard,
  card
}: CardItemProps) {
  return (
    <li 
      className="group @container flex flex-wrap items-start gap-2 rounded-xl border border-white/20 p-1 shadow-[0_2px_4px_0_hsla(236,63%,33%,0.35)]"
      style={{ backgroundColor: card.color }}
    >
      {/* Task text */}
      <div className="
        min-h-6 min-w-0 flex-1
        flex items-center
        rounded-lg bg-white/60 px-2 py-0
        text-sm md:text-base wrap-anywhere font-shantell

        group-has-checked:line-through
        group-has-checked:opacity-60
        transition-all duration-200
      ">
        {children}
      </div>

       {/* Footer */}
      <div 
        className="
          ml-auto flex flex-wrap items-center gap-2
          @max-[599px]:w-full
          @max-[599px]:justify-end
        "
      >
        {/* Checkbox */}
        <input 
          type="checkbox" 
          className="
            relative box-border m-0 h-6 w-6 min-h-6 min-w-6 shrink-0 
            appearance-none rounded-lg border border-white/55 bg-white/60
            cursor-pointer transition-colors duration-200
            hover:bg-white/85 checked:border-indigo-900/45 checked:bg-white/90

            focus-visible:outline-2 focus-visible:outline-indigo-900/65 focus-visible:outline-offset-2

            before:content-[''] before:absolute before:left-1/2 before:top-1/2
            before:h-3 before:w-1.5 before:-translate-x-1/2 before:-translate-y-1/2
            before:rotate-45 before:scale-0 before:origin-center
            before:border-r-3 before:border-b-3 before:border-indigo-950
            before:transition-transform before:duration-200
            checked:before:scale-100
          "
        />

        {/* Date */}
        <p 
          className="flex h-6 shrink-0 items-center rounded-lg bg-white/60 px-2 text-sm font-shantell"
        >
          {card.date}
        </p>

        {/* Actions */}
        <div 
          className="flex h-6 shrink-0 items-center gap-3 rounded-lg bg-white/60 px-2"
        >
          <button 
            type="button" 
            aria-label="Move card up" 
            onClick={() => { moveCardUp(index) }}
            className="transition-opacity duration-200 hover:opacity-70"
          >
            <i className="fa-solid fa-angle-up" aria-hidden="true"></i>
          </button>

          <button 
            type="button" 
            aria-label="Move card down" 
            onClick={() => { moveCardDown(index) }}
            className="transition-opacity duration-200 hover:opacity-70"
          >
            <i className="fa-solid fa-angle-down" aria-hidden="true"></i>
          </button>

          <button 
            type="button" 
            aria-label="Edit card" 
            onClick={() => { handleEditCard(index) }}
            className="transition-opacity duration-200 hover:opacity-70"
          >
            <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
          </button>

          <button 
            type="button" 
            aria-label="Delete card" 
            onClick={() => { handleDeleteCard(index) }}
            className="transition-opacity duration-200 hover:opacity-70"
          >
            <i className="fa-regular fa-trash-can" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </li>
  );
}
