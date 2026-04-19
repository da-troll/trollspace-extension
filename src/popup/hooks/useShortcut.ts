import { useEffect } from "react";

/**
 * Listen for Ctrl/Cmd+Shift+L inside the popup. The Chrome `commands` entry
 * handles the *global* shortcut (to open the popup); this hook covers the
 * in-popup case where the user presses the same combo again.
 */
export function useCaptureShortcut(onFire: () => void): void {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && (e.key === "L" || e.key === "l")) {
        e.preventDefault();
        e.stopPropagation();
        onFire();
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [onFire]);
}
