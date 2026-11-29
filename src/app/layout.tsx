import type { Metadata } from "next";
import { AppShell } from "@/shared/components/layout/app-shell";
import { ThemeProvider } from "@/shared/components/layout/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevLab",
  description: "A browser-based developer workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
