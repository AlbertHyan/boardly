import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

interface MarkdownPreviewProps {
  content: string;
}

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <article className="
      markdown-preview
      w-full h-full max-w-[80ch] mx-auto resize-none p-4 font-inter rounded-lg bg-white scrollbar-thumb-slate-400 overflow-y-auto wrap-anywhere contain-[paint]
    ">
      <Markdown remarkPlugins={[remarkGfm, remarkBreaks]}>
        {content}
      </Markdown>
    </article>
  );
}
