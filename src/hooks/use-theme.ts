import { signal, useSignalEffect } from "@preact/signals";

export type Theme = "system" | "light" | "dark";

const saved = document.documentElement.dataset.theme;
const theme = signal<Theme>(
  saved === "light" || saved === "dark" ? saved : "system",
);

export function useTheme() {
  useSignalEffect(() => {
    const selected = theme.value;
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    root.dataset.theme = selected;
    let printing = false;

    const apply = () => {
      const dark =
        selected === "dark" || (selected === "system" && systemTheme.matches);
      root.dataset.colorMode = dark && !printing ? "dark" : "light";
      if (themeColor) themeColor.content = dark ? "#121212" : "#f5f5f5";
    };

    const beforePrint = () => {
      printing = true;
      apply();
    };
    const afterPrint = () => {
      printing = false;
      apply();
    };

    apply();
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    if (selected === "system") {
      systemTheme.addEventListener("change", apply);
    }
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      systemTheme.removeEventListener("change", apply);
    };
  });

  function changeTheme(next: Theme) {
    theme.value = next;
    try {
      localStorage.setItem("resume-theme", next);
    } catch {
      // The theme still applies for the current page.
    }
  }

  return { theme: theme.value, changeTheme };
}
