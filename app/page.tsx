import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import LoggedOutDotGridBackground from '@/components/kui/logged-out-dot-grid-background';
import FloatingWrapper from '@/components/floating-wrapper';
import ThemeSwitcherMinimal from '@/components/kui/theme-switcher-minimal';
import CrosshairSystem from '@/components/kui/twinkle';
import LineDrawThenFillText from '@/components/kui/line-draw-text';
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
} from '@/components/ui/tooltip';
import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

export default async function Home() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (user) {
        return redirect('/protected');
    }

    return (
        <main className="flex justify-center items-center h-screen w-screen">
            <LoggedOutDotGridBackground />
            <ThemeSwitcherMinimal className="fixed z-20 top-8 right-8" />
            <CrosshairSystem
                count={6}
                speed={0.4}
                strokeWidth={3}
                segmentLength={30}
                minDelay={1000}
                maxDelay={5000}
            />
            <div className="flex flex-col justify-center items-center gap-4 h-fit backdrop-blur-lg p-8 rounded-lg">
                <div>
                    <LineDrawThenFillText text="kortal²" duration={2} />
                </div>
                <div className="flex flex-row gap-2">
                    <a href="/sign-in">
                        <Button variant="ghost">Sign In</Button>
                    </a>
                    <span className="cursor-not-allowed">
                        <Button variant="ghost" disabled>
                            Sign Up
                        </Button>
                    </span>
                </div>
                {/*<Card className="w-full max-w-md">
          <CardHeader className="flex flex-col justify-center items-center gap-4">
            <CardTitle className="flex flex-row w-full justify-center items-center text-2xl">
              <span className="font-light">d</span>
              <span className="font-bold">e</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button variant="outline">
              <a href="/sign-up">Sign Up</a>
            </Button>
            <Button>
              <a href="/sign-in">Sign In</a>
            </Button>
          </CardContent>
        </Card>*/}
            </div>
        </main>
    );
}
