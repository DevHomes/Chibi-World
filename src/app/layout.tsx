import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import "../components/composer.css";
import "./studio.css";

export const metadata: Metadata = {
  title: "Chibi World — Character Workshop",
  description: "Create animated chibi characters and compose illustrated GitHub profile banners.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Browser extensions may add attributes to the document element before hydration.
  return <html lang="en" suppressHydrationWarning>
    <body>
      <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem storageKey="chibi-world-theme">
        {children}
      </ThemeProvider>
    </body>
  </html>;
}
