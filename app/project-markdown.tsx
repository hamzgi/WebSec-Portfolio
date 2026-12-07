import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

export default function ProjectMarkdown({ content, className, tableClassName }: { content: string; className?: string; tableClassName?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          table: ({ node: _node, ...props }) => <div className={tableClassName}><table {...props} /></div>,
          img: ({ node: _node, ...props }) => props.src ? <img {...props} loading="lazy" referrerPolicy="no-referrer" /> : null,
          a: ({ node: _node, ...props }) => props.href ? <a {...props} /> : <span>{props.children}</span>,
        }}
      >{content}</ReactMarkdown>
    </div>
  );
}
