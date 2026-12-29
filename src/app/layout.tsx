import type { Metadata } from "next";
import { toolRegistry } from "@/app/_config/tool-registry";
import { ToolSearch } from "@/modules/workspace/tool-search";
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
          <AppShell
            tools={toolRegistry}
            search={
              toolRegistry.length ? <ToolSearch tools={toolRegistry} /> : null
            }
          >
            {children}
          </AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
