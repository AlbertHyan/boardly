interface BoardTitleInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
}

export default function BoardTitleInput({
  value,
  onChange,
  placeholder = 'Untitled',
  ariaLabel
}: BoardTitleInputProps) {
  return (
    <input 
      className="
        flex-1 font-shantell font-medium h-12.5 w-full rounded-2xl border border-white/18 bg-black/5 
        px-5 py-4 text-center text-[clamp(var(--small-font-size),4vw,1.2rem)] transition-colors duration-800
      "
      type="text"
      maxLength={42}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
  );
}
