'use client';
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Shed from '@/components/kalepwa/shed';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    getScheduleForDate as getFallbackScheduleForDate,
    type Period,
    type ScheduleResponse,
} from '@/lib/kalepwa/fallbackSchedule';

// New helper to format a Date as MM-DD-YY
function getFormattedDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${month}-${day}-${year}`;
}

function formatDateString(dateStr: string): string {
    try {
        // Array of month names
        const months = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
        ];
        // Array of weekday names starting from Sunday
        const weekdays = [
            'Sunday',
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
        ];
        const [month, day, year] = dateStr.split('-').map(Number);
        const fullYear = year < 70 ? 2000 + year : 1900 + year;

        // Create a Date object
        const dateObj = new Date(fullYear, month - 1, day);
        const weekday = weekdays[dateObj.getDay()];

        const daySuffix = (day: number): string => {
            if (day >= 11 && day <= 13) return 'th';
            switch (day % 10) {
                case 1:
                    return 'st';
                case 2:
                    return 'nd';
                case 3:
                    return 'rd';
                default:
                    return 'th';
            }
        };
        return `${weekday}, ${months[month - 1]} ${day}${daySuffix(day)}`; //, ${fullYear}`;
    } catch (error) {
        return '...';
    }
}

const PERIOD_FIELDS: (keyof Period)[] = [
    'period',
    'course',
    'name',
    'teacher',
    'room',
    'time1',
    'time2',
];

function normalizePeriod(entry: unknown): Period | null {
    if (!entry || typeof entry !== 'object') {
        return null;
    }

    const record = entry as Record<string, unknown>;

    return {
        period:
            typeof record.period === 'string'
                ? record.period
                : typeof record.period === 'number'
                  ? String(record.period)
                  : '',
        course: typeof record.course === 'string' ? record.course : '',
        name: typeof record.name === 'string' ? record.name : '',
        teacher: typeof record.teacher === 'string' ? record.teacher : '',
        room: typeof record.room === 'string' ? record.room : '',
        time1: typeof record.time1 === 'string' ? record.time1 : '',
        time2: typeof record.time2 === 'string' ? record.time2 : '',
    } satisfies Period;
}

function normalizeScheduleResponse(value: unknown): ScheduleResponse | null {
    if (!value || typeof value !== 'object') {
        return null;
    }

    const record = value as Record<string, unknown>;

    if (typeof record.date !== 'string') {
        return null;
    }

    if (!Array.isArray(record.periods)) {
        return null;
    }

    const periods: Period[] = [];
    for (const entry of record.periods) {
        const normalized = normalizePeriod(entry);
        if (!normalized) {
            return null;
        }
        periods.push(normalized);
    }

    return { date: record.date, periods } satisfies ScheduleResponse;
}

function schedulesMatch(a: ScheduleResponse, b: ScheduleResponse): boolean {
    if (a.date !== b.date) {
        return false;
    }

    if (a.periods.length !== b.periods.length) {
        return false;
    }

    return a.periods.every((period, index) => {
        const other = b.periods[index];
        if (!other) {
            return false;
        }
        return PERIOD_FIELDS.every((field) => period[field] === other[field]);
    });
}

const fetchJsonData = async (url: string): Promise<unknown> => {
    const response = await axios.get(url, { timeout: 5000 });
    return response.data;
};

export default function Home() {
    // New state for current date, initialized as today
    const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
    const [data, setData] = useState<ScheduleResponse>(() => {
        const today = new Date();
        const formatted = getFormattedDate(today);
        return getFallbackScheduleForDate(formatted);
    });
    const [error, setError] = useState<string | null>(null);

    const [isMobile, setIsMobile] = useState(false);
    const [buffering, setBuffering] = useState(true);
    const requestIdRef = useRef(0);

    const expandVariants = {
        expanded: { width: isMobile ? '100%' : '30rem', height: '36rem' }, // 63vh
        collapsed: { width: isMobile ? '100%' : '25rem', height: '10vh' },
        special: { width: isMobile ? '100%' : '30rem', height: '25vh' }, // for one period
    };

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 640);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const dateStr = getFormattedDate(currentDate);

        // 1) Immediately set local fallback (fast and deterministic)
        const fallback = getFallbackScheduleForDate(dateStr);
        setData(fallback);
        setError(null);
        setBuffering(true);

        const requestId = ++requestIdRef.current;

        // 2) Then revalidate with remote API and update if different
        const url = `https://kaleflake.vercel.app/schedule/get/${dateStr}`;
        fetchJsonData(url)
            .then((remote) => {
                if (requestId !== requestIdRef.current) return;
                const normalized = normalizeScheduleResponse(remote);
                if (!normalized) {
                    setError(
                        'Using fallback schedule: invalid response from server'
                    );
                    return;
                }
                // Only update state if the server result differs from fallback
                if (!schedulesMatch(normalized, fallback)) {
                    setData(normalized);
                }
            })
            .catch((err) => {
                if (requestId !== requestIdRef.current) return;
                // Keep fallback, just record that remote failed
                setError(`Using fallback schedule: ${(err as Error).message}`);
            })
            .finally(() => {
                if (requestId !== requestIdRef.current) return;
                setBuffering(false);
            });
    }, [currentDate]);

    // Event handlers to change the date
    const handlePrev = () => {
        // setData({ empty: true, periods: [] });
        setBuffering(true);
        setCurrentDate((prev) => {
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() - 1);
            return newDate;
        });
    };

    const handleNext = () => {
        // setData({ empty: true, periods: [] });
        setBuffering(true);
        setCurrentDate((prev) => {
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() + 1);
            return newDate;
        });
    };

    const handleToday = () => {
        // setData({ empty: true, periods: [] });
        setBuffering(true);
        setCurrentDate(new Date());
    };

    const borderClasses: Record<number, string> = {
        0: 'border-orange-300 dark:border-orange-600', // Sunday
        1: 'border-red-300 dark:border-red-600', // Monday
        2: 'border-yellow-300 dark:border-yellow-600', // Tuesday
        3: 'border-blue-300 dark:border-blue-600', // Wednesday
        4: 'border-purple-300 dark:border-purple-600', // Thursday
        5: 'border-blue-500 dark:border-blue-800', // Friday (deeper blue)
        6: 'border-green-300 dark:border-green-600', // Saturday
    };
    const dayBorderClass = borderClasses[currentDate.getDay()];

    return (
        <div className="flex flex-col items-center sm:p-6 sm:scale-100 scale-90 w-full">
            {/* New mobile controls container */}
            <div className="flex sm:hidden justify-between items-center mb-4 w-full max-w-xs">
                <Button
                    onClick={handlePrev}
                    variant="outline"
                    className="rounded-full p-2"
                >
                    <ChevronLeft />
                </Button>
                <Button onClick={handleToday} variant="outline">
                    Today
                </Button>
                <Button
                    onClick={handleNext}
                    variant="outline"
                    className="rounded-full p-2"
                >
                    <ChevronRight />
                </Button>
            </div>
            <div className={`transition-all flex flex-row items-center gap-4`}>
                <Button
                    onClick={handlePrev}
                    variant="outline"
                    className="hidden sm:block rounded-full p-2"
                >
                    <ChevronLeft />
                </Button>
                <motion.div
                    variants={expandVariants}
                    initial="collapsed"
                    animate={
                        data.periods.length == 1
                            ? 'special'
                            : data.periods.length > 0
                              ? 'expanded'
                              : 'collapsed'
                    }
                    transition={{ duration: 0.5, type: 'spring', bounce: 0.25 }}
                    className={`relative border ${dayBorderClass} border-opacity-60 dark:border-opacity-40 bg-white dark:bg-zinc-950 py-10 px-6 rounded-xl shadow-md flex flex-col justify-between items-center gap-2 text-left`}
                >
                    {buffering && (
                        <div
                            role="status"
                            className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur dark:bg-zinc-900/80 dark:text-zinc-300"
                        >
                            <span
                                aria-hidden="true"
                                className="inline-flex h-3 w-3 animate-spin rounded-full border-[2px] border-zinc-400 border-t-transparent dark:border-zinc-500"
                            />
                            <span>Syncing…</span>
                        </div>
                    )}
                    <h1
                        className={`text-2xl font-bold ${data.periods.length > 0 ? 'mb-1' : '-translate-y-7'}`}
                    >
                        {formatDateString(getFormattedDate(currentDate))}
                    </h1>
                    {data.periods.length === 0 && (
                        <p
                            className={`text-md text-gray-500 dark:text-gray-400 italic ${data.periods.length > 0 ? '' : '-translate-y-8'}`}
                        >
                            ~nothing to see here...~
                        </p>
                    )}
                    <div className="flex flex-col gap-2 p-0 mx-4 w-full justify-center items-center">
                        <AnimatePresence>
                            {data.periods.map((period) => (
                                // eslint-disable-next-line react/jsx-key
                                <Shed
                                    period={period.period}
                                    course={period.course}
                                    name={period.name}
                                    teacher={period.teacher}
                                    room={period.room}
                                    time1={period.time1}
                                    time2={period.time2}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                </motion.div>
                <Button
                    onClick={handleNext}
                    variant="outline"
                    className="hidden sm:block rounded-full p-2"
                >
                    <ChevronRight />
                </Button>
            </div>
            <Button
                onClick={handleToday}
                variant="outline"
                className="mt-4 hidden sm:block"
            >
                Today
            </Button>
            {error && <p className="mt-2 text-red-500">{error}</p>}
        </div>
    );
}
