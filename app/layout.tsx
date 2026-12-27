import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";
import { getLocale } from "next-intl/server";
import { ThemeProvider } from "@/components/layout/ThemeProvider";

export const metadata: Metadata = {
    title: "NextStep",
    description: "MVP Project",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
    // Locale resolved by the next-intl proxy from the URL (/en, /fr, /es)
    const locale = await getLocale();

    return (
        <html lang={locale} suppressHydrationWarning>
            <body className="flex flex-col min-h-screen overscroll-none">
                <ThemeProvider>{children}</ThemeProvider>
            </body>
        </html>
    );
}