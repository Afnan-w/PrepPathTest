import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cn } from '../../lib/utils';

/** Renders inline $...$ math with KaTeX. No dangerous external input is accepted. */
export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <span className={cn(className)}>
      {parts.map((part, index) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const html = katex.renderToString(part.slice(1, -1), { throwOnError: false });
          return <span key={index} dangerouslySetInnerHTML={{ __html: html }} />;
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
