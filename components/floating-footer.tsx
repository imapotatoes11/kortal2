'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { ThemeSwitcher } from './theme-switcher';
import { Button } from './ui/button';
import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from 'next-themes';

const FloatingFooter = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [themeModalOpen, setThemeModalOpen] = useState(false);
    const { theme, setTheme } = useTheme();

    return (
        <motion.div
            initial={{ width: '48px', height: '48px' }}
            animate={{
                width: isExpanded ? '200px' : '48px',
                height: isExpanded ? '120px' : '48px',
            }}
            transition={{ duration: 0.75, type: "spring" }}
            className="fixed bottom-4 left-4 bg-white dark:bg-zinc-950 rounded-lg shadow-lg overflow-hidden"
            onMouseEnter={() => { setIsExpanded(true) }}
            onMouseLeave={() => { if (!themeModalOpen) setIsExpanded(false) }}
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
                        <p className="text-xs">
                            Powered by{" "}<br />
                            <a
                                href="https://github.com/imapotatoes11"
                                target="_blank"
                                className="font-bold hover:underline"
                                rel="noreferrer"
                            >
                                @imapotatoes11
                            </a>
                        </p>
                        {/* <ThemeSwitcher /> */}
                        <div className="flex flex-row gap-2 justify-between">
                            <Button onClick={() => setTheme('light')} variant="ghost" className="w-full">
                                <Sun size={16} />
                            </Button>
                            <Button onClick={() => setTheme('dark')} variant="ghost" className="w-full">
                                <Moon size={16} />
                            </Button>
                            <Button onClick={() => setTheme('system')} variant="ghost" className="w-full">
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
                        transition={{
                            enter: { duration: 2, type: "spring" },
                            exit: { duration: 0.1, type: "ease" }
                        }}
                        className="w-12 h-12 rounded-full bg-white dark:bg-zinc-950 flex items-center justify-center">
                        <div className="w-4 h-4 bg-zinc-700 dark:bg-zinc-200 shadow-lg rounded-full" />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default FloatingFooter;