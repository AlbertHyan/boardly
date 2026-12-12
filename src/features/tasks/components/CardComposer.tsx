import { useLayoutEffect, useState, useRef } from "react";
import { ArrowRight, Plus } from "lucide-react";

interface CardComposerProps {
  handleAddCard: (color: string) => void;
  cardValue: string;
  setCardValue: (value: string) => void;
  getRandomColor: () => string;
  onExtraAction?: () => void;
}

const MAX_LINES = 6;

export default function CardComposer({
  cardValue,
  setCardValue,
  handleAddCard,
  getRandomColor,
  onExtraAction,
}: CardComposerProps) {
  const [randomColor] = useState(getRandomColor);
  const [isMultiline, setIsMultiline] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isButtonActive = cardValue.trim().length > 0;

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    const styles = getComputedStyle(el);
    const fontSize = parseFloat(styles.fontSize) || 16;
    const lineHeight =
      styles.lineHeight === "normal"
        ? fontSize * 1.5
        : parseFloat(styles.lineHeight) || fontSize * 1.5;
    const paddingY =
      (parseFloat(styles.paddingTop) || 0) +
      (parseFloat(styles.paddingBottom) || 0);
    const borderY =
      (parseFloat(styles.borderTopWidth) || 0) +
      (parseFloat(styles.borderBottomWidth) || 0);

    const oneLineTotal = lineHeight + paddingY + borderY;
    const computedMaxHeight = Math.round(lineHeight * MAX_LINES + paddingY + borderY);
    
    el.style.maxHeight = `${computedMaxHeight}px`;
    el.style.height = "auto";

    const fullHeight = el.scrollHeight;
    const nextMultiline =
      cardValue.includes("\n") || fullHeight > oneLineTotal + 2;

    setIsMultiline((prev) => (prev === nextMultiline ? prev : nextMultiline));

    const finalHeight = Math.min(fullHeight, computedMaxHeight);
    el.style.height = `${finalHeight}px`;
    el.style.overflowY = fullHeight > computedMaxHeight ? "auto" : "hidden";
  }, [cardValue]);

  const handleSubmit = () => {
    if (!isButtonActive) return;
    handleAddCard(randomColor);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const plusButton = (
    <button
      type="button"
      onClick={onExtraAction}
      aria-label="Additional actions"
      className="
        flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center
        rounded-full bg-black/15 text-lg font-medium transition hover:bg-black/25
      "
    >
      <Plus />
    </button>
  );

  const submitButton = (
    <button
      type="button"
      onClick={handleSubmit}
      disabled={!isButtonActive}
      aria-label="Add card"
      className="
        flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full
        px-4 text-sm font-medium transition
        enabled:bg-black enabled:text-white enabled:hover:opacity-90
        disabled:cursor-not-allowed disabled:bg-black/15 disabled:opacity-50
      "
    >
      <ArrowRight />
    </button>
  );

  return (
    <div
      className={`
        flex w-full rounded-3xl border border-white/15 
        bg-white px-3 py-2 shadow-lg transition-colors focus-within:border-white/40
        ${isMultiline ? "flex-col gap-2" : "items-end gap-2"}
      `}
      style={{backgroundColor: `${randomColor.slice(0, -2) + 15}`}}
    >
      {!isMultiline && plusButton}

      <textarea
        ref={textareaRef}
        rows={1}
        value={cardValue}
        onChange={(event) => setCardValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter card content..."
        aria-label="Card content"
        className="
          box-border min-w-0 w-full resize-none border-0 bg-transparent
          px-1 py-1.5 font-shantell leading-normal outline-none
        "
      />

      {!isMultiline ? (
        submitButton
      ) : (
        <div className="flex items-center justify-between">
          {plusButton}
          {submitButton}
        </div>
      )}
    </div>
  );
}
