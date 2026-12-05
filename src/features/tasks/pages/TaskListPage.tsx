import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { useNavigate } from 'react-router';

import type { Board, Task, TaskListItem } from '@shared/types/board';

import CardComposer from '@features/tasks/components/CardComposer';
import CardList from '@features/tasks/components/CardList.tsx';
import { motion } from 'motion/react';
// import BoardTitleInput from '@shared/components/BoardTitleInput';


interface TaskListPageProps {
  board: Board;
  taskList: TaskListItem;
  setBoards: Dispatch<SetStateAction<Board[]>>;
}


export default function TaskListPage({
  board,
  taskList,
  setBoards
}: TaskListPageProps) {
  const navigate = useNavigate();

  const [cardValue, setCardValue] = useState("");
  const [textareaHeight, setTextareaHeight] = useState("auto");

  const cards = taskList.tasks;

  useEffect(() => {
    document.title =
      `${taskList.title} [ ${cards.length} ] | Boardly`;
  }, [taskList.title, cards.length]);

  function updateTasks(updater: SetStateAction<Task[]>) {
    setBoards((prevBoards) =>
      prevBoards.map((currentBoard) => {
        if (currentBoard.id !== board.id) {
          return currentBoard;
        }

        return {
          ...currentBoard,
          items: currentBoard.items.map((item) => {
            if (item.type !== 'task-list' || item.id !== taskList.id) {
              return item;
            }

            const nextTasks =
              typeof updater === "function"
                ? updater(item.tasks)
                : updater;

            return {
              ...item,
              tasks: nextTasks
            };
          }),
        };
      })
    );
  }

  function updateTitle(newTitle: string) {
    setBoards((previousBoards) =>
      previousBoards.map((currentBoard) =>
        currentBoard.id !== board.id
          ? currentBoard
          : {
            ...currentBoard,
            items: currentBoard.items.map((item) =>
              item.type === 'task-list' &&
                item.id === taskList.id
                ? {
                  ...item,
                  title: newTitle,
                }
                : item
            ),
          }
      )
    );
  }

  function getRandomColor(): string {
    const letters = "0123456789ABCDEF";
    let color = "#";

    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }

    return `${color}50`;
  }

  function formatDate(timestamp: number): string {
    const date = new Date(timestamp);

    return [
      String(date.getDate()).padStart(2, "0"),
      String(date.getMonth() + 1).padStart(2, "0"),
      date.getFullYear(),
    ].join(".");
  }

  function handleAddCard(color: string) {
    const now = Date.now();

    const newCard = {
      id: crypto.randomUUID(),
      text: cardValue.trim(),
      color,
      date: formatDate(now),
      currentTime: now,
      completed: false,
    };

    updateTasks((previous) => [...previous, newCard]);

    setCardValue("");
    setTextareaHeight("auto");
  }

  function moveCard(index: number, direction: number) {
    updateTasks((previous) => {
      const next = [...previous];
      const target = index + direction;

      if (target < 0 || target >= next.length) {
        return previous;
      }

      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  }

  function deleteCard(index: number) {
    updateTasks((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  function editCard(index: number) {
    const card = cards[index];

    if (!card) return;

    setCardValue(card.text);
    deleteCard(index);
  }

  return (
    <motion.main 
      className="app-container flex flex-col gap-y-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="board-page__toolbar">
        <button
          type="button"
          className="button--back font-medium"
          onClick={() => navigate(`/boards/${board.id}`)}
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
          <span className="font-meidum">Back to project</span>
        </button>

        <h2 className="board-page__toolbar-title font-press-start">
          {cards.length} Tasks
        </h2>
      </div>

      <input
        className="board-title-input input-style font-medium"
        type="text"
        maxLength={42}
        value={taskList.title}
        onChange={(event) => updateTitle(event.target.value)}
        aria-label="Task list title"
      />

      <CardComposer
        cardValue={cardValue}
        setCardValue={setCardValue}
        textareaHeight={textareaHeight}
        setTextareaHeight={setTextareaHeight}
        handleAddCard={handleAddCard}
        getRandomColor={getRandomColor}
      />

      <div className="rounded-xl bg-black/5 p-4">
        <div className="mb-4 px-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span>Tasks: {cards.length}</span>
          <span>Completed: 0</span>
          <span>Fast: 0</span>
        </div>

        <CardList
          cards={cards}
          moveCardUp={(index) => moveCard(index, -1)}
          moveCardDown={(index) => moveCard(index, 1)}
          handleEditCard={editCard}
          handleDeleteCard={deleteCard}
        />
      </div>
    </motion.main>
  );
}
