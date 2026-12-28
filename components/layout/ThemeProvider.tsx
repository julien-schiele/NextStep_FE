"use client";

import { ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * next-themes injects an inline script that applies the theme before hydration (no flash).
 * React 19 warns when it renders an executable <script> on the client, where it never runs
 * anyway. The server HTML keeps a runnable script; the client render gets an inert type.
 * (The script carries suppressHydrationWarning, so the type mismatch is expected.)
 */
const scriptProps = { type: typeof window === "undefined" ? "text/javascript" : "text/plain" };

export function ThemeProvider({ children }: { children: ReactNode }) {
    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            scriptProps={scriptProps}
        >
            {children}
        </NextThemesProvider>
    );
}
