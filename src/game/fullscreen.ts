export function isMobileOrTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const hasTouch =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  const compactViewport = Math.min(window.innerWidth, window.innerHeight) <= 900;
  return (coarsePointer || hasTouch) && (compactViewport || window.innerWidth <= 1024);
}

export function isPortraitOrientation(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

export function isCurrentlyFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function enterLandscapeFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  try {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    if (!isCurrentlyFullscreen()) {
      if (typeof docEl.requestFullscreen === 'function') {
        await docEl.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
      } else if (typeof docEl.webkitRequestFullscreen === 'function') {
        await docEl.webkitRequestFullscreen();
      }
    }
  } catch {
    // Fullscreen can be blocked when not triggered directly by a user gesture or inside restricted iframes
  }

  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('landscape');
    }
  } catch {
    // Orientation lock is only supported in fullscreen/installed mobile browsers
  }

  return isCurrentlyFullscreen();
}

export async function exitAppFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  try {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
    } else if (
      doc.webkitFullscreenElement &&
      typeof doc.webkitExitFullscreen === 'function'
    ) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore exit errors gracefully
  }
  return isCurrentlyFullscreen();
}
