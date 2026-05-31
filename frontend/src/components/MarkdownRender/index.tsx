import { useMemo } from 'react';

interface MarkdownRenderProps {
  content: string;
  className?: string;
}

// Tiny, dependency-free markdown-ish renderer.
// Supports: HTML escaping, **bold**, *italic*, `code`, ordered/unordered lists,
// and preserves line breaks. Suitable for short LLM-generated snippets.
function transform(raw: string): string {
  const escape = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const lines = raw.split(/\r?\n/);
  const out: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      out.push('</ol>');
      inOl = false;
    }
  };

  const inline = (s: string) =>
    escape(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>');

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (/^\s*[-*]\s+/.test(line)) {
      if (inOl) {
        out.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul class="md-ul">');
        inUl = true;
      }
      out.push(`<li>${inline(line.replace(/^\s*[-*]\s+/, ''))}</li>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      if (inUl) {
        out.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol class="md-ol">');
        inOl = true;
      }
      out.push(`<li>${inline(line.replace(/^\s*\d+\.\s+/, ''))}</li>`);
      continue;
    }

    if (line.trim() === '') {
      closeLists();
      out.push('<br/>');
      continue;
    }

    closeLists();
    out.push(`<p class="md-p">${inline(line)}</p>`);
  }

  closeLists();
  return out.join('');
}

export default function MarkdownRender({ content, className }: MarkdownRenderProps) {
  const html = useMemo(() => transform(content ?? ''), [content]);

  return (
    <div
      className={className}
      // Content is sanitized by `escape()` above; only the markdown-derived
      // tags we emit ourselves remain.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
