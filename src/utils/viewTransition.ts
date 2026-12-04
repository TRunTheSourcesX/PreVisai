import { flushSync } from 'react-dom';

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

/**
 * Progressive SPA View Transitions helper.
 * Respects prefers-reduced-motion and falls back cleanly on unsupported browsers.
 */
export function withViewTransition(update: () => void): void {
  if (typeof document === 'undefined') {
    update();
    return;
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const doc = document as DocumentWithVT;
  if (!prefersReduced && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(() => {
      flushSync(update);
    });
    return;
  }

  update();
}
