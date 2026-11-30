import type { Metadata } from "next";
import { I18nProvider } from "@/i18n/I18nContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "RotinaFlow — Kanban Pessoal & Rotina Diária",
  description:
    "Organize sua academia, estudos, trabalho, alimentação e hora de acordar em um Kanban moderno sincronizado na nuvem com Supabase.",
};

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('rotinaflow-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:text-indigo-300">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
