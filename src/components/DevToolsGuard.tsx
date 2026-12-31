import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {RotateCw, ShieldAlert} from 'lucide-react';

interface DevToolsGuardProps {
  children: ReactNode;
}

const SIZE_THRESHOLD_PX = 180;
const DEBUGGER_THRESHOLD_MS = 120;
const CHECK_INTERVAL_MS = 1500;

function isMobileOrTouchOnly(): boolean {
  if (typeof window === 'undefined') return true;
  const ua = navigator.userAgent || '';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return true;
  }
  const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const hasHover = window.matchMedia?.('(hover: hover)').matches ?? false;
  return hasCoarsePointer && !hasHover;
}

function isTopLevelWindow(): boolean {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
}

function checkWindowSizeDelta(): boolean {
  if (isMobileOrTouchOnly() || !isTopLevelWindow()) {
    return false;
  }
  const widthDiff = Math.abs(window.outerWidth - window.innerWidth);
  const heightDiff = Math.abs(window.outerHeight - window.innerHeight);
  return widthDiff > SIZE_THRESHOLD_PX || heightDiff > SIZE_THRESHOLD_PX;
}

function checkDebuggerTiming(): boolean {
  if (isMobileOrTouchOnly() || document.hidden) {
    return false;
  }
  const start = performance.now();
  // eslint-disable-next-line no-debugger
  debugger;
  const elapsed = performance.now() - start;
  return elapsed > DEBUGGER_THRESHOLD_MS;
}

/**
 * Client-side deterrent guard that blocks common DevTools shortcuts, disables
 * the context menu, and replaces the entire app (unmounting any active video
 * player) when Developer Tools are detected on desktop browsers.
 */
export function DevToolsGuard({children}: DevToolsGuardProps) {
  const [detected, setDetected] = useState(false);
  const [stillOpenWarning, setStillOpenWarning] = useState(false);
  const [checkingReload, setCheckingReload] = useState(false);
  const sizeHitCountRef = useRef(0);

  // Block context menu and common DevTools / View Source keyboard shortcuts
  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const isF12 = event.key === 'F12' || event.keyCode === 123;
      const isCtrlShiftDev =
        event.ctrlKey && event.shiftKey && (key === 'i' || key === 'j' || key === 'c');
      const isCtrlViewSource = event.ctrlKey && !event.shiftKey && !event.altKey && key === 'u';
      const isMacCmdOptDev =
        event.metaKey && event.altKey && (key === 'i' || key === 'j' || key === 'c');

      if (isF12 || isCtrlShiftDev || isCtrlViewSource || isMacCmdOptDev) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu, {capture: true});
    document.addEventListener('keydown', handleKeyDown, {capture: true});

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, {capture: true});
      document.removeEventListener('keydown', handleKeyDown, {capture: true});
    };
  }, []);

  // Periodic desktop DevTools check (safe on mobile and embedded frames)
  useEffect(() => {
    if (detected || isMobileOrTouchOnly()) {
      return;
    }

    const runCheck = () => {
      if (document.hidden) return;

      if (checkWindowSizeDelta()) {
        sizeHitCountRef.current += 1;
        // Require 2 consecutive hits so transient window resizing does not false-trigger
        if (sizeHitCountRef.current >= 2) {
          setDetected(true);
          return;
        }
      } else {
        sizeHitCountRef.current = 0;
      }

      if (checkDebuggerTiming()) {
        setDetected(true);
      }
    };

    const handleResize = () => {
      if (checkWindowSizeDelta()) {
        sizeHitCountRef.current += 1;
        if (sizeHitCountRef.current >= 2) {
          setDetected(true);
        }
      } else {
        sizeHitCountRef.current = 0;
      }
    };

    const interval = window.setInterval(runCheck, CHECK_INTERVAL_MS);
    window.addEventListener('resize', handleResize, {passive: true});

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, [detected]);

  // Prevent background scrolling while locked out
  useEffect(() => {
    if (!detected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [detected]);

  const handleReloadAttempt = useCallback(() => {
    setCheckingReload(true);
    setStillOpenWarning(false);

    // Run fresh detection check before allowing reload
    window.setTimeout(() => {
      const stillOpen = checkWindowSizeDelta() || checkDebuggerTiming();
      setCheckingReload(false);

      if (stillOpen) {
        setStillOpenWarning(true);
        return;
      }

      window.location.reload();
    }, 80);
  }, []);

  if (detected) {
    return (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="devtools-warning-title"
        aria-describedby="devtools-warning-desc"
        className="fixed inset-0 z-[9999] flex min-h-screen w-full items-center justify-center bg-[#070709] px-4 py-10 text-[#F4F4F5] select-none"
      >
        <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#101014] p-8 text-center shadow-2xl shadow-black/80">
          <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-[#E5A93B]/35 bg-[#E5A93B]/10 text-[#E5A93B]">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>

          <h1
            id="devtools-warning-title"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] text-balance"
          >
            Developer Tools Detected
          </h1>

          <p
            id="devtools-warning-desc"
            className="mt-3 text-sm leading-relaxed text-[#A1A1AA]"
          >
            Access to this application is restricted while Developer Tools are open. Please close
            Developer Tools and reload the page to continue.
          </p>

          {stillOpenWarning && (
            <p className="mt-4 rounded-lg border border-[#E5A93B]/30 bg-[#E5A93B]/10 px-3 py-2 text-xs font-medium text-[#E5A93B]">
              Developer Tools still appear to be open. Close them completely, then try again.
            </p>
          )}

          <button
            type="button"
            onClick={handleReloadAttempt}
            disabled={checkingReload}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E5A93B] px-5 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RotateCw
              className={`h-4 w-4 ${checkingReload ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {checkingReload ? 'Checking...' : 'Reload Page'}
          </button>

          <p className="mt-5 font-display text-sm text-[#71717A]">Cinephile</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
