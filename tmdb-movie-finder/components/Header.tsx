"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ToastProvider";
import {
  Film,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { label: "Search", href: "/", icon: Film },
  { label: "Favorites", href: "/favorites", icon: Heart },
];

const Header = () => {
  const pathname = usePathname();
  const toast = useToast();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setUser(localStorage.getItem("mf:user"));
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isDark = resolvedTheme === "dark";

  const activeHref = useMemo(() => {
    if (!pathname) return "/";
    return pathname.startsWith("/favorites") ? "/favorites" : "/";
  }, [pathname]);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
    toast({
      title: isDark ? "Lights on" : "Lights off",
      description: isDark
        ? "Switching to a brighter palette."
        : "Immersive dark mode engaged.",
    });
  };

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("mf:user");
    setUser(null);
    toast({
      title: "Logged out",
      description: "Come back soon for more cinematic adventures.",
    });
    setTimeout(() => {
      window.location.reload();
    }, 250);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-indigo-800/30 bg-background/80 backdrop-blur-xl backdrop-saturate-150 shadow-lg shadow-indigo-900/5">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-black gradient-text-vibrant"
          >
            <Film className="h-7 w-7 text-indigo-400 drop-shadow" />
            CineVerse
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className="gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle theme"
                onClick={toggleTheme}
                className="rounded-full border border-indigo-700/40 bg-card/70 hover:bg-card/90"
              >
                {isDark ? (
                  <Sun className="h-5 w-5 text-yellow-400" />
                ) : (
                  <Moon className="h-5 w-5 text-indigo-500" />
                )}
              </Button>
            )}

            {user ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Logout"
                className="rounded-full border border-indigo-700/40 bg-card/70 hover:bg-card/90"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            ) : (
              <Link href="/login" className="hidden md:block">
                <Button variant="outline" size="sm" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Button>
              </Link>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden border border-indigo-700/40 bg-card/70 hover:bg-card/90 rounded-full"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-indigo-800/40 bg-background/95 backdrop-blur-xl shadow-xl shadow-indigo-900/10">
          <nav className="space-y-2 p-4">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="block">
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-3"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            {!user && (
              <Link href="/login" className="block">
                <Button variant="outline" className="w-full gap-2">
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Button>
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
