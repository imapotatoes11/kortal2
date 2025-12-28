import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoggedOutDotGridBackground from "@/components/kui/logged-out-dot-grid-background";
import FloatingWrapper from "@/components/floating-wrapper";
import ThemeSwitcherMinimal from "@/components/kui/theme-switcher-minimal";

export default async function Home() {
  return (
    <main className="flex h-screen w-screen">
      <LoggedOutDotGridBackground />
      <ThemeSwitcherMinimal className="fixed z-20 top-8 right-8" />
      <div className="relative z-10 h-full -translate-y-20 flex flex-col justify-center items-center gap-6 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="flex flex-col justify-center items-center gap-4">
            <CardTitle className="flex flex-row w-full justify-center items-center text-2xl">
              <span className="font-light">d</span>
              <span className="font-bold">e</span>
            </CardTitle>
            {/* <Pulse /> */}
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button variant="outline">
              <a href="/sign-up">Sign Up</a>
            </Button>
            <Button>
              <a href="/sign-in">Sign In</a>
            </Button>
          </CardContent>
          {/* <CardFooter className="flex justify-between">
            </CardFooter> */}
        </Card>
      </div>
    </main>
  );
}
