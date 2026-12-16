import { useDeferredValue, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Minimize2, Maximize2, Columns2, Edit, Eye } from "lucide-react";
import { motion } from 'motion/react';

import type { Dispatch, SetStateAction } from "react";
import type { Board, NoteItem } from "@shared/types/board";

import MarkdownPreview from "../components/MarkdownPreview";


type EditorMode = 'edit' | 'preview' | 'split';

interface NotePageProps {
  board: Board;
  note: NoteItem;
  setBoards: Dispatch<SetStateAction<Board[]>>;
}

export default function NotePage({ board, note, setBoards }: NotePageProps) {
  const navigate = useNavigate();

  const [mode, setMode] = useState<EditorMode>('split');

  const previewContent = useDeferredValue(note.content);

  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    document.title = `${note.title} | Boardly`;
  }, [note.title]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === editorContainerRef.current);
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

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

  async function toggleFullscreen() {
    const element = editorContainerRef.current;

    if (!element) return;

    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen();
      } else if (!document.fullscreenElement) {
        await element.requestFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  }

  const wordCount = note.content.trim()
    ? note.content.trim().split(/\s+/).length
    : 0;

  const characterCount = Array.from(note.content).length;

  const contentSize = new Blob([note.content]).size;

  const formattedSize =
    contentSize < 1024
      ? `${contentSize} B`
      : `${(contentSize / 1024).toFixed(2)} KB`;

  const editor = (
    <textarea
      className="w-full h-full max-w-[80ch] mx-auto resize-none p-4 font-inter rounded-lg bg-white scrollbar-thumb-slate-400"
      value={note.content}
      onChange={(event) =>
        updateNote({ content: event.target.value })
      }
      placeholder="Write your Markdown here..."
      aria-label="Markdown editor"
      spellCheck
    />
  );

  const preview = <MarkdownPreview content={previewContent} />;

  const modeButtonClass = (buttonMode: EditorMode) =>
    ` flex-1 flex-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
    ${mode === buttonMode
      ? 'bg-white text-black shadow-sm'
      : 'bg-white/25 text-gray-600 hover:bg-black/5 cursor-pointer'
    }
  `;


  return (
    <motion.main
      className="app-container flex h-[calc(100dvh-6.25rem)] min-h-0 flex-col gap-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div 
        className="flex flex-wrap items-center gap-4"
      >
        <button
          type="button"
          className="button--back shrink-0"
          onClick={() => navigate(`/boards/${board.id}`)}
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
          <span className="font-medium">Back to board</span>
        </button>

        <input
          className="
            flex-1 font-shantell font-medium h-12.5 w-full rounded-2xl border border-white/18 bg-black/5 
            px-5 py-4 text-center text-[clamp(var(--small-font-size),4vw,1.2rem)] transition-colors duration-800
          "
          type="text"
          maxLength={120}
          value={note.title}
          onChange={(event) =>
            updateNote({ title: event.target.value })
          }
          aria-label="Note title"
          placeholder="Note title"
        />
      </div>

      <div
        ref={editorContainerRef}
        className="note-editor-container flex min-h-0 flex-1 flex-col rounded-xl bg-black/5 px-2 pb-2 overflow-hidden"
      >
        {/* Toolbar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-2">

          {/* Stats */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            <span className="bg-black/5 p-2 rounded-lg">Words: {wordCount}</span>
            <span className="bg-black/5 p-2 rounded-lg">Characters: {characterCount}</span>
            <span className="bg-black/5 p-2 rounded-lg">Size: {formattedSize}</span>
          </div>

          {/* Mode switcher */}
          <div
            className="grid grid-flow-col auto-cols-fr gap-1 rounded-xl bg-black/5 p-1"
            role="group"
            aria-label="Note editor mode"
          >
            <button
              type="button"
              className={modeButtonClass('split')}
              aria-pressed={mode === 'split'}
              onClick={() => setMode('split')}
            >
              <Columns2 size={18} />
              <span>Split</span>
            </button>

            <button
              type="button"
              className={modeButtonClass('edit')}
              aria-pressed={mode === 'edit'}
              onClick={() => setMode('edit')}
            >
              <Edit size={18} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              className={modeButtonClass('preview')}
              aria-pressed={mode === 'preview'}
              onClick={() => setMode('preview')}
            >
              <Eye size={18} />
              <span>Preview</span>
            </button>
          </div>

          {/* Fullscreen */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="rounded-lg p-2 cursor-pointer transition-colors hover:bg-black/10"
            >
              {isFullscreen ? (<Minimize2 size={18} />) : (<Maximize2 size={18} />)}
            </button>
          </div>
        </div>

        {mode === 'edit' && editor}

        {mode === 'preview' && preview}

        {mode === 'split' && (
          <div
            className="
              flex-1 grid-rows-2 lg:grid-rows-1
              grid grid-cols-1 gap-2 overflow-hidden lg:grid-cols-2
              fullscreen:size-full fullscreen:max-w-none fullscreen:rounded-none
            "
          >
            {editor}
            {preview}
          </div>
        )}
      </div>
    </motion.main>
  );
}
