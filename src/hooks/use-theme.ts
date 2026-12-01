import { useLayoutEffect, useState } from "react";

export type Theme = "system" | "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = document.documentElement.dataset.theme;
    return saved === "light" || saved === "dark" ? saved : "system";
  });

  useLayoutEffect(() => {
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    root.dataset.theme = theme;
    let printing = false;

    const apply = () => {
      const dark =
        theme === "dark" || (theme === "system" && systemTheme.matches);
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
    if (theme === "system") {
      systemTheme.addEventListener("change", apply);
    }
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      systemTheme.removeEventListener("change", apply);
    };
  }, [theme]);

  function changeTheme(next: Theme) {
    setTheme(next);
    try {
      localStorage.setItem("resume-theme", next);
    } catch {
      // The theme still applies for the current page.
    }
  }

  return { theme, changeTheme };
}
