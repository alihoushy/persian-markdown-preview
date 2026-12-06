import { useEffect, useMemo, useRef } from 'react';
import {
  hasMermaidBlocks,
  normalizeMarkdownLinks,
  normalizeRtlArrows,
  renderMarkdown,
} from '../lib/markdown';
import { renderMermaidDiagrams } from '../lib/mermaid';
import { useThemeScheme } from '../lib/useThemeScheme';

type MarkdownPreviewProps = {
  markdown: string;
};

export function MarkdownPreview({ markdown }: MarkdownPreviewProps) {
  const previewRef = useRef<HTMLDivElement | null>(null);
  // Keep the HTML prop stable so unrelated app renders preserve Mermaid's SVGs.
  const html = useMemo(() => ({ __html: renderMarkdown(markdown) }), [markdown]);
  const scheme = useThemeScheme();

  useEffect(() => {
    normalizeMarkdownLinks(previewRef.current);
    normalizeRtlArrows(previewRef.current);
  }, [html]);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview || !hasMermaidBlocks(preview)) {
      return;
    }

    const controller = new AbortController();
    renderMermaidDiagrams(preview, scheme, controller.signal);
    return () => controller.abort();
  }, [html, scheme]);

  if (!markdown.trim()) {
    return (
      <div className="flex min-h-[320px] min-w-0 max-w-full items-center justify-center rounded-3xl border border-dashed border-base-content/25 bg-base-100 p-8 text-center text-base-content/60">
        هنوز محتوایی برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <article
      ref={previewRef}
      className="markdown-preview min-h-[320px] min-w-0 max-w-full overflow-hidden rounded-3xl border border-base-content/10 bg-base-100 p-5 shadow-sm sm:p-6 md:p-8"
      dangerouslySetInnerHTML={html}
    />
  );
}
