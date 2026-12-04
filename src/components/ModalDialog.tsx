import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  ariaLabel?: string;
  panelClassName?: string;
  children: ReactNode;
}

let cachedDisplayTransitionSupport: boolean | undefined;

/**
 * Reliable discrete display-transition probe per modern-web-guidance:
 * Firefox 129+ reports CSS.supports('transition-behavior', 'allow-discrete') === true
 * without animating display; probing computed display distinguishes real support.
 */
function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeDialogSmoothly(dialog: HTMLDialogElement) {
  if (!dialog.open) return;

  if (!supportsTopLayerExit()) {
    if (dialog.hasAttribute('data-closing')) return;
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: false });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => window.setTimeout(r, 450)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }

  if (dialog.open) {
    dialog.close();
  }
}

/**
 * Native <dialog> modal following modern-web-guidance:
 * - Uses showModal() for built-in top-layer, inert background, focus return, and Esc dismissal.
 * - Never adds role="dialog" or aria-modal.
 * - Never mutates html/body overflow (uses CSS overscroll-behavior: contain).
 * - Animates smoothly to & from the top layer using @starting-style, overlay,
 *   transition-behavior: allow-discrete, and data-closing fallback for Firefox/Safari.
 */
export function ModalDialog({
  open,
  onClose,
  labelledBy,
  ariaLabel,
  panelClassName = 'w-full max-w-2xl',
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [rendered, setRendered] = useState(open);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute('data-closing');
      setRendered(true);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void closeDialogSmoothly(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void closeDialogSmoothly(dialog);
      }
    };

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      onCloseRef.current();
      // Keep contents visible briefly while native overlay/display exit transition settles
      if (supportsTopLayerExit()) {
        const anims = dialog.getAnimations({ subtree: false });
        if (anims.length > 0) {
          void Promise.allSettled(anims.map((a) => a.finished)).then(() => {
            if (!dialog.open) setRendered(false);
          });
          return;
        }
      }
      setRendered(false);
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    // Progressive-enhancement light-dismiss fallback when closedby is unsupported (Safari)
    let cleanupOutside: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          void closeDialogSmoothly(dialog);
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupOutside?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={labelledBy}
      aria-label={!labelledBy ? ariaLabel : undefined}
      className={`${panelClassName} open:flex open:flex-col overflow-visible`}
    >
      {rendered || open ? children : null}
    </dialog>
  );
}
