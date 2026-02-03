'use client';
import { useTheme } from 'next-themes';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
} from '../ui/dropdown-menu';
import { MoonIcon, SunIcon, MonitorIcon, ChevronDownIcon } from 'lucide-react';

interface ThemeSwitcherMinimalProps {
    className?: string;
}

export default function ThemeSwitcherMinimal({
    className = '',
}: ThemeSwitcherMinimalProps) {
    const { theme, setTheme } = useTheme();
    return (
        <div className={className}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="cursor-pointer">
                        {theme == 'light' ? (
                            <SunIcon />
                        ) : theme == 'dark' ? (
                            <MoonIcon />
                        ) : (
                            <MonitorIcon />
                        )}{' '}
                        <ChevronDownIcon />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        onClick={() => setTheme('light')}
                    >
                        <SunIcon />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        onClick={() => setTheme('dark')}
                    >
                        <MoonIcon />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        onClick={() => setTheme('system')}
                    >
                        <MonitorIcon />
                    </Button>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
