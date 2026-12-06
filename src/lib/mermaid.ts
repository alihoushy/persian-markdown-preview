import type { ThemeScheme } from './themes';

type Mermaid = typeof import('mermaid').default;

let mermaidReady: Promise<Mermaid> | undefined;
let configuredScheme: ThemeScheme | undefined;
let renderQueue = Promise.resolve();
let diagramCounter = 0;
const pendingRenders = new WeakMap<HTMLElement, Promise<void>>();

function configure(mermaid: Mermaid, scheme: ThemeScheme): void {
  if (configuredScheme === scheme) {
    return;
  }

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: scheme === 'dark' ? 'dark' : 'default',
    fontFamily: 'inherit',
  });

  configuredScheme = scheme;
}

async function renderDiagram(mermaid: Mermaid, source: string): Promise<string> {
  const id = `mermaid-diagram-${++diagramCounter}`;

  try {
    return (await mermaid.render(id, source)).svg;
  } catch (error) {
    const type = mermaid.detectType(source);
    if (type !== 'flowchart' && type !== 'flowchart-v2') {
      throw error;
    }

    // Quote parenthesized pipe labels on retry. Skip quoted text and comments.
    const normalized = source.replace(
      /"[^"]*"|^[ \t]*%%[^\r\n]*|((?:-{2,}>|-\.+->|={2,}>)\s*\|)([^|"\r\n]*[()][^|"\r\n]*)\|/gm,
      (match, opening: string | undefined, label: string | undefined) =>
        label === undefined ? match : `${opening}"${label.trim()}"|`,
    );

    if (normalized === source) {
      throw error;
    }

    return (await mermaid.render(id, normalized)).svg;
  }
}

function luminance(color: string): number | undefined {
  const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
  if (!rgb) {
    return undefined;
  }

  const [red, green, blue] = rgb.slice(1).map((channel) => {
    const value = Number(channel) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Preserve custom fills and correct labels whose inherited color has poor contrast. */
function improveFlowchartContrast(svg: SVGSVGElement): void {
  svg.querySelectorAll('g.node, g.cluster').forEach((group) => {
    const shape = group.querySelector('.label-container, :scope.cluster > rect');
    const label = group.querySelector<HTMLElement | SVGElement>('.nodeLabel, .cluster-label span, .label text, .cluster-label text');
    if (!shape || !label) {
      return;
    }

    const property = label instanceof SVGElement ? 'fill' : 'color';
    const background = luminance(getComputedStyle(shape).fill);
    const foreground = luminance(getComputedStyle(label)[property]);
    if (background === undefined || foreground === undefined) {
      return;
    }

    const contrast = (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05);
    if (contrast < 4.5) {
      const color = background > 0.179 ? '#000' : '#fff';
      label.style.setProperty(property, color, 'important');
      label.querySelectorAll('p').forEach((paragraph) => {
        paragraph.style.setProperty('color', color, 'important');
      });
    }
  });
}

async function renderScheme(
  mermaid: Mermaid,
  nodes: HTMLElement[],
  scheme: ThemeScheme,
  signal: AbortSignal,
): Promise<void> {
  configure(mermaid, scheme);

  for (const node of nodes) {
    if (signal.aborted) {
      return;
    }
    if (!node.isConnected || node.querySelector(`:scope > svg[data-mermaid-theme="${scheme}"]`)) {
      continue;
    }

    try {
      const source = decodeURIComponent(node.dataset.mermaidSource ?? '');
      const svg = await renderDiagram(mermaid, source);
      if (signal.aborted || !node.isConnected) {
        return;
      }

      if (scheme === 'light') {
        node.innerHTML = svg;
      } else {
        node.insertAdjacentHTML('beforeend', svg);
      }

      const element = node.lastElementChild;
      if (element instanceof SVGSVGElement) {
        element.dataset.mermaidTheme = scheme;
        if (element.classList.contains('flowchart')) {
          // Keep the labels legible when a wide flowchart needs to scroll.
          element.style.setProperty('--mermaid-readable-width', `${element.viewBox.baseVal.width * 0.75}px`);
          improveFlowchartContrast(element);
        }
      }
      node.classList.add('mermaid-rendered');
    } catch (error) {
      if (!signal.aborted && node.isConnected && scheme === 'light') {
        node.classList.add('mermaid-error');
        node.title = error instanceof Error ? error.message : 'خطا در رسم نمودار Mermaid';
      }
    }
  }
}

export function renderMermaidDiagrams(container: HTMLElement, scheme: ThemeScheme, signal: AbortSignal): void {
  const render = renderQueue.then(async () => {
    if (signal.aborted) {
      return;
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>('pre.mermaid[data-mermaid-source]:not(.mermaid-error)'));
    if (!nodes.length) {
      return;
    }

    let mermaid: Mermaid;
    try {
      mermaidReady ??= import('mermaid').then(({ default: instance }) => instance);
      mermaid = await mermaidReady;
    } catch {
      if (!signal.aborted) {
        nodes.forEach((node) => {
          node.classList.add('mermaid-error');
          node.title = 'بارگذاری Mermaid با خطا روبه‌رو شد.';
        });
      }
      return;
    }

    // Labels are measured during rendering, so wait for Vazirmatn.
    if ('fonts' in document) {
      await document.fonts.ready;
    }
    // Keep a paper palette for printing, even when the preview uses dark SVGs.
    await renderScheme(mermaid, nodes, 'light', signal);
    if (scheme === 'dark' && !signal.aborted) {
      await renderScheme(mermaid, nodes.filter((node) => !node.classList.contains('mermaid-error')), 'dark', signal);
    }
  });

  pendingRenders.set(container, render);
  // Mermaid's configuration is global. Serialize initialization and rendering.
  renderQueue = render.catch(() => {});
}

export async function waitForMermaidDiagrams(printArea: HTMLElement | null): Promise<void> {
  const preview = printArea?.querySelector<HTMLElement>('.markdown-preview');
  if (!preview) {
    return;
  }

  let pending = pendingRenders.get(preview);
  while (pending) {
    await pending;
    const latest = pendingRenders.get(preview);
    if (latest === pending) {
      return;
    }
    pending = latest;
  }
}
