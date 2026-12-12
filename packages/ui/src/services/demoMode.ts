const DEMO_STORAGE_KEY = "dnnr.demo";

/**
 * Demo mode is a browser-session-only flag. It deliberately uses
 * `sessionStorage` rather than `localStorage`: reloading the app starts a
 * fresh demo with the bundled sample data, and closing the browser ends it.
 */
function readStoredDemo(): boolean {
  try {
    return window.sessionStorage.getItem(DEMO_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

let active = typeof window !== "undefined" && readStoredDemo();

export function isDemoMode(): boolean {
  return active;
}

export function setDemoMode(value: boolean): void {
  active = value;
  if (typeof window === "undefined") return;

  try {
    if (value) {
      window.sessionStorage.setItem(DEMO_STORAGE_KEY, "1");
    } else {
      window.sessionStorage.removeItem(DEMO_STORAGE_KEY);
    }
  } catch {
    // Storage can be unavailable in privacy modes; the in-memory demo still
    // works for the current page.
  }
}
