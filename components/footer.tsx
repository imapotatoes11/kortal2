'use client';
import { Button } from '@/components/ui/button';
import { Github } from 'lucide-react';
import Link from 'next/link';
import { signOutAction } from '@/app/actions';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from './ui/tooltip';

export default function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="border-t py-6 dark:bg-zinc-900 w-full">
            <div className="container md:px-24 flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
                <div className="flex flex-col items-center gap-4 px-8 md:px-0">
                    <nav className="flex flex-col items-start justify-start gap-2">
                        <Link
                            href="/"
                            className="text-sm font-medium hover:underline underline-offset-4"
                        >
                            Home
                        </Link>
                        <Link
                            href="/protected?legacy=true"
                            className="text-sm font-medium hover:underline underline-offset-4"
                        >
                            Legacy
                        </Link>
                        <Link
                            href="/protected/test"
                            className="text-sm font-medium hover:underline underline-offset-4"
                        >
                            Test
                        </Link>
                        <Link
                            href="/protected/experiment"
                            className="text-sm font-medium hover:underline underline-offset-4"
                        >
                            Experiments
                        </Link>
                        <Link
                            href="/protected/beta"
                            className="text-sm font-medium hover:underline underline-offset-4"
                        >
                            Beta
                        </Link>
                    </nav>
                </div>

                <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={scrollToTop}
                                        className="rounded-full"
                                    >
                                        ↑
                                        <span className="sr-only">
                                            Back to top
                                        </span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Back to Top</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        {/* <Button variant="ghost" size="icon" onClick={scrollToTop} className="rounded-full">
                            ↑<span className="sr-only">Back to top</span>
                        </Button> */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link
                                            href="https://github.com/imapotatoes11"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Github className="h-4 w-4" />
                                            <span className="sr-only">
                                                GitHub
                                            </span>
                                        </Link>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>@imapotatoes11</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        {/* <Button variant="ghost" size="icon" asChild>
                            <Link href="https://github.com/imapotatoes11" target="_blank" rel="noopener noreferrer">
                                <Github className="h-4 w-4" />
                                <span className="sr-only">GitHub</span>
                            </Link>
                        </Button> */}
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => {
                            // Add your sign out logic here
                            console.log('Sign out clicked');
                            signOutAction();
                        }}
                    >
                        Sign out
                    </Button>
                </div>
            </div>
        </footer>
    );
}
