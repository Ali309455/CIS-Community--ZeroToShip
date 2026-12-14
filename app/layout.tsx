import type { Metadata } from "next";
import AppShell from "@/components/shared/app-shell";
import QueryProvider from "@/providers/query-provider";
import { AuthProvider } from "@/providers/auth-provider";
import Splash from "@/components/shared/splash";
import { Toaster } from "sonner";
import { ThemeScript } from "@/components/shared/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "PeerBuild | Campus project directory",
  description:
    "Find the project that needs exactly your skill. PeerBuild is a live directory of student side-projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <Splash />
        <Toaster position="top-center" richColors />
        <QueryProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
