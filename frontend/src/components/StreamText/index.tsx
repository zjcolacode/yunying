import MarkdownRender from '@/components/MarkdownRender';

interface StreamTextProps {
  text: string;
  /** Hide the blinking caret once streaming is finished. */
  done?: boolean;
  className?: string;
}

export default function StreamText({ text, done, className }: StreamTextProps) {
  return (
    <span className={`stream-text ${className ?? ''}`}>
      <MarkdownRender content={text} className="stream-text__body" />
      {!done && <span className="stream-text__caret" aria-hidden="true" />}
    </span>
  );
}
