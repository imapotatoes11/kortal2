'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Shed from '@/components/kalepwa/shed';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

const fetchJsonData = async (url: string): Promise<any> => {
    const response = await axios.get(url);
    return response.data;
};

export default function OldInsert() {
    // New state for current date, initialized as today
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [data, setData] = useState<any>({ empty: true, periods: [] });
    const [error, setError] = useState<string | null>(null);

    // const [isMobile, setIsMobile] = useState(false);
    const [buffering, setBuffering] = useState(false);

    const expandVariants = {
        expanded: { width: '30rem', height: '36rem' }, // 63vh
        collapsed: { width: '25rem', height: '10vh' },
        special: { width: '30rem', height: '25vh' }, // for one period
    };

    // useEffect(() => {
    //     const handleResize = () => {
    //         setIsMobile(window.innerWidth < 640);
    //     }
    //     handleResize();
    //     window.addEventListener('resize', handleResize);
    //     return () => window.removeEventListener('resize', handleResize);
    // }, []);

    useEffect(() => {
        const url = `https://kaleflake.vercel.app/schedule/get/${getFormattedDate(currentDate)}`;
        const fetchData = async () => {
            try {
                const jsonData = await fetchJsonData(url);
                setData(jsonData);
                setError(null);
            } catch (err) {
                setError((err as Error).message);
            }
            setBuffering(false);
        };
        fetchData();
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
        <div className="flex flex-col items-center justify-center p-6">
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
            <div
                className={`transition-all flex flex-row items-center ${data.periods.length > 0 ? 'gap-4' : 'gap-12'}`}
            >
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
                    className={`max-w-[90vw] sm:max-w-none border-2 ${dayBorderClass} border-opacity-50 dark:border-opacity-35 bg-white dark:bg-zinc-950 py-12 px-6 rounded-2xl shadow-xl flex flex-col justify-between items-center gap-2 text-left`}
                >
                    <h1
                        className={`text-xl sm:text-2xl font-medium ${data.periods.length > 0 ? 'mb-1' : '-translate-y-7'}`}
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
                            {' '}
                            `
                            {data.periods.map((period: any) => (
                                // eslint-disable-next-line react/jsx-key
                                <Shed
                                    isBuffering={buffering}
                                    period={period.period}
                                    course={period.course}
                                    name={period.name}
                                    teacher={period.teacher}
                                    room={period.room}
                                    time1={period.time1}
                                    time2={period.time2}
                                    key={period.period}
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
