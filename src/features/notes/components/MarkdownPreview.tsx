import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

interface MarkdownPreviewProps {
  content: string;
}

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <article className="markdown-preview">
      <Markdown remarkPlugins={[remarkGfm, remarkBreaks]}>
        {content}
      </Markdown>
    </article>
  );
}
