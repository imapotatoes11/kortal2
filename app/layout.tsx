import { EnvVarWarning } from "@/components/env-var-warning";
import HeaderAuth from "@/components/header-auth";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/utils/supabase/check-env-vars";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Link from "next/link";
import "./globals.css";
import FloatingFooter from "@/components/floating-footer";
import FloatingWrapper from "@/components/floating-wrapper";
import Footer from "@/components/footer";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "kortal²",
  description: "Unparalleled procrastination",
};

const geistSans = Geist({
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geistSans.className} suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <main className="min-h-screen flex flex-col items-center">
            <div className="flex-1 w-full flex flex-col gap-20 items-center">
              <nav className="w-full backdrop-blur-2xl z-90 fixed top-0 flex justify-center border-b border-b-foreground/10 h-16">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                  <div className="flex gap-5 items-center font-semibold text-2xl">
                    <Link href={"/"}><span className="font-light">d</span><span className="font-bold">e</span></Link>
                    {/* <div className="flex items-center gap-2">
                    <DeployButton />
                  </div> */}
                  </div>
                  {!hasEnvVars ? <EnvVarWarning /> : <HeaderAuth />}
                </div>
              </nav>

              <div className="flex flex-col h-screen gap-20 max-w-5xl p-5 pt-20">
                {children}
              </div>

              {/* <FloatingFooter /> */}
              <FloatingWrapper />

              <div className="w-full min-h-36 hidden">
                {/* TODO: footer currently broken */}
                <Footer />
              </div>
              <Footer />

              {/* <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
                <p>
                  Powered by{" "}
                  <a
                    href="https://github.com/imapotatoes11"
                    target="_blank"
                    className="font-bold hover:underline"
                    rel="noreferrer"
                  >
                    @imapotatoes11
                  </a>
                </p>
                <ThemeSwitcher />
              </footer> */}
            </div>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
