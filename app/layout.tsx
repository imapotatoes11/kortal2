import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import FloatingWrapper from "@/components/floating-wrapper";
import { TooltipProvider } from "@/components/ui/tooltip";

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
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geistSans.className} suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          // disableTransitionOnChange
        >
          {/*<FloatingWrapper />*/}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
