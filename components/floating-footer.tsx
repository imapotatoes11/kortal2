'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { ThemeSwitcher } from './theme-switcher';
import { Button } from './ui/button';
import { Info, Laptop, Moon, Settings, Sun, RefreshCcw } from 'lucide-react';
import { useTheme } from 'next-themes';

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Code from './kui/code';

const getRandomQuote = (arr: any[]): string => {
    const element = arr[Math.floor(Math.random() * arr.length)];
    return typeof element === 'object' && element !== null
        ? element.quote
        : element || '';
};

interface FloatingFooterProps {
    user: any;
    quotes?: String[];
}
const FloatingFooter = ({ user, quotes }: FloatingFooterProps) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const { theme, setTheme } = useTheme();

    const [quote, setQuote] = useState<String>(getRandomQuote(quotes || []));

    return (
        <motion.div
            initial={{ width: '48px', height: '48px' }}
            animate={{
                width: isExpanded ? '200px' : '48px',
                height: isExpanded ? '120px' : '48px',
            }}
            transition={{ duration: 0.75, type: 'spring' }}
            className="fixed bottom-4 left-4 bg-white dark:bg-zinc-950 rounded-lg shadow-lg overflow-hidden z-10"
            onMouseEnter={() => {
                setIsExpanded(true);
            }}
            onMouseLeave={(e) => {
                if (!modalOpen) setIsExpanded(false);
                // If the pointer is still inside the container after the leave, keep expanded
                // const target = e.relatedTarget as Node | null;
                // if (!target || !e.currentTarget.contains(target)) {
                //   if (!modalOpen) setIsExpanded(false);
                // }
            }}
        >
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 flex flex-col gap-2"
                    >
                        {/* <p className="text-sm text-gray-600">© 2024 Your Company</p>
                        <button className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 transition-colors">
                            Contact Us
                        </button> */}
                        <div className="flex flex-row gap-2 items-center justify-between">
                            <p className="text-xs">
                                Powered by <br />
                                <a
                                    href="https://github.com/imapotatoes11"
                                    target="_blank"
                                    className="font-bold hover:underline"
                                    rel="noreferrer"
                                >
                                    @imapotatoes11
                                </a>
                            </p>
                            <Dialog
                                onOpenChange={(open) => {
                                    setModalOpen(open);
                                    if (!open) setIsExpanded(false);
                                }}
                            >
                                <DialogTrigger asChild>
                                    <Button variant="ghost" className="w-fit">
                                        {/* <Settings size={16} /> */}
                                        <Info size={16} />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="_sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle className="text-2xl">
                                            Info
                                        </DialogTitle>
                                        <DialogDescription>
                                            Powered by{' '}
                                            <a
                                                href="https://github.com/imapotatoes11"
                                                className="font-bold hover:underline"
                                                rel="noreferrer"
                                                target="_blank"
                                            >
                                                @imapotatoes11
                                            </a>
                                            <br />
                                            <span className="flex flex-row gap-1.5 justify-start items-center">
                                                Build<Code>v0.0.2</Code>
                                            </span>
                                        </DialogDescription>
                                    </DialogHeader>
                                    {/* <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="name" className="text-right">
                                                Name
                                            </Label>
                                            <Input id="name" value="Pedro Duarte" className="col-span-3" />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="username" className="text-right">
                                                Username
                                            </Label>
                                            <Input id="username" value="@peduarte" className="col-span-3" />
                                        </div>
                                    </div> */}
                                    {quotes && quotes.length > 0 && (
                                        <div className="border-t mt-4 pt-4 flex flex-row justify-between max-h-36 overflow-y-auto">
                                            <p>{quote}</p>
                                            <Button
                                                variant="ghost"
                                                onClick={() =>
                                                    setQuote(
                                                        getRandomQuote(
                                                            quotes || []
                                                        )
                                                    )
                                                }
                                                className="mt-2"
                                            >
                                                <RefreshCcw
                                                    width={20}
                                                    height={20}
                                                />
                                            </Button>
                                        </div>
                                    )}
                                    <div className="flex flex-col justify-start">
                                        <h2 className="text-lg font-bold">
                                            User Information
                                        </h2>
                                        <p>
                                            Status:{' '}
                                            {user?.role || 'Not logged in'}
                                        </p>
                                        <p>Email: {user?.email || '--'}</p>
                                        <br />
                                        <p>User Agent:</p>
                                        <pre className="text-xs font-mono p-3 rounded border max-h-48 overflow-auto w-full">
                                            {JSON.stringify(user, null, 2)}
                                        </pre>
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button>Close</Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                        {/* <ThemeSwitcher /> */}
                        <div className="flex flex-row gap-2 justify-between">
                            <Button
                                onClick={() => setTheme('light')}
                                variant={
                                    theme === 'light' ? 'secondary' : 'ghost'
                                }
                                className="w-full"
                            >
                                <Sun size={16} />
                            </Button>
                            <Button
                                onClick={() => setTheme('dark')}
                                variant={
                                    theme === 'dark' ? 'secondary' : 'ghost'
                                }
                                className="w-full"
                            >
                                <Moon size={16} />
                            </Button>
                            <Button
                                onClick={() => setTheme('system')}
                                variant={
                                    theme === 'system' ? 'secondary' : 'ghost'
                                }
                                className="w-full"
                            >
                                <Laptop size={16} />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {!isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        // transition={{
                        //     enter: { duration: 2, type: "spring" },
                        //     exit: { duration: 0.1, type: "ease" }
                        // }}
                        transition={{ duration: 0.6, type: 'spring' }}
                        className="w-12 h-12 rounded-full bg-white dark:bg-zinc-950 flex items-center justify-center"
                    >
                        {/* <div className="w-4 h-4 bg-zinc-700 dark:bg-zinc-200 shadow-lg rounded-full" /> */}
                        {theme === 'light' && <Sun size={16} />}
                        {theme === 'dark' && <Moon size={16} />}
                        {theme === 'system' && <Laptop size={16} />}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default FloatingFooter;
