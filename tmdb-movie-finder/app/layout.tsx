import Header from "@/components/Header";
import ThemeProvider from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { FavoritesProvider } from "@/hooks/useFavorites";
import "../styles/globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen transition-colors duration-500 bg-background text-foreground relative font-inter"
      >
        <ThemeProvider>
          <ToastProvider>
            <FavoritesProvider>
              <Header />
              <main>{children}</main>
            </FavoritesProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
