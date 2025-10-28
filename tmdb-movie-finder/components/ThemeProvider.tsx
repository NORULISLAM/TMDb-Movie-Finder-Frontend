"use client";
import {
  ThemeProvider as NextThemesProvider,
  useTheme,
  type ThemeProviderProps,
} from "next-themes";
import { useEffect } from "react";

const ThemeClassSync = () => {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    const root = document.documentElement;
    root.classList.remove("light-theme", "dark-theme");
    const themeClass =
      resolvedTheme === "dark" ? "dark-theme" : "light-theme";
    root.classList.add(themeClass);
  }, [resolvedTheme]);

  return null;
};

const ThemeProvider = ({ children, ...props }: ThemeProviderProps) => (
  <NextThemesProvider
    attribute="class" // puts class="dark" on <html>
    defaultTheme="system" // use OS theme on first load
    enableSystem // respond to OS changes
    disableTransitionOnChange // avoid flicker
    {...props}
  >
    <ThemeClassSync />
    {children}
  </NextThemesProvider>
);
export default ThemeProvider;
