'use client';
import {
    getScheduleForDate as getFallbackScheduleForDate,
    type Period,
    type ScheduleResponse,
} from '@/lib/kalepwa/fallbackSchedule';
import Shed from '@/components/kalepwa/shed';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const PERIOD_FIELDS: (keyof Period)[] = [
    'period',
    'course',
    'name',
    'teacher',
    'room',
    'time1',
    'time2',
];

// New helper to format a Date as MM-DD-YY
function getFormattedDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${month}-${day}-${year}`;
}

const fetchJsonData = async (url: string): Promise<unknown> => {
    const response = await axios.get(url, { timeout: 5000 });
    return response.data;
};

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

export default function CurrentPeriod({
    special = false,
}: {
    special?: boolean;
}) {
    const currentDate = new Date();
    const [error, setError] = useState<string | null>(null);
    const [buffering, setBuffering] = useState(true);
    const requestIdRef = useRef(0);
    const [data, setData] = useState<ScheduleResponse>(() => {
        const today = new Date();
        const formatted = getFormattedDate(today);
        return getFallbackScheduleForDate(formatted);
    });

    const [currentPeriod, setCurrentPeriod] = useState<Period | null>(null);
    const [periodProgress, setPeriodProgress] = useState(0);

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
            .catch((err: any) => {
                if (requestId !== requestIdRef.current) return;
                // Keep fallback, just record that remote failed
                setError(`Using fallback schedule: ${(err as Error).message}`);
            })
            .finally(() => {
                if (requestId !== requestIdRef.current) return;
                setBuffering(false);
            });
    }, []);

    useEffect(() => {
        // Function to compute the current period and its progress
        const computeCurrentPeriod = () => {
            const now = new Date();
            const nowMinutes = now.getHours() * 60 + now.getMinutes();

            let foundPeriod = {
                period: null as Period | null,
                startMinutes: 0,
                endMinutes: 0,
            };

            for (const period of data.periods) {
                let [startHour, startMinute] = period.time1
                    .replaceAll(/[(AM)(PM)( )]/g, '')
                    .split(':')
                    .map(Number);
                if (period.time1.includes('PM')) {
                    startHour += startHour < 12 ? 12 : 0;
                }

                let [endHour, endMinute] = period.time2
                    .replaceAll(/[(AM)(PM)( )]/g, '')
                    .split(':')
                    .map(Number);
                if (period.time2.includes('PM')) {
                    endHour += endHour < 12 ? 12 : 0;
                }

                const startMinutes = startHour * 60 + startMinute;
                const endMinutes = endHour * 60 + endMinute;

                if (nowMinutes >= startMinutes && nowMinutes <= endMinutes) {
                    foundPeriod.period = period;
                    foundPeriod.startMinutes = startMinutes;
                    foundPeriod.endMinutes = endMinutes;
                    break;
                }
            }

            setCurrentPeriod(foundPeriod.period);

            if (foundPeriod.period) {
                const progress =
                    (nowMinutes - foundPeriod.startMinutes) /
                    (foundPeriod.endMinutes - foundPeriod.startMinutes);
                setPeriodProgress(progress);
            }
        };

        // Initial calculation
        computeCurrentPeriod();

        // Update every 30 seconds
        const intervalId = setInterval(computeCurrentPeriod, 30_000);

        // Cleanup on unmount or when schedule data changes
        return () => clearInterval(intervalId);
    }, [data]);

    if (currentPeriod) {
        return (
            <div
                className={`flex flex-col justify-start gap-4 w-full ${special ? 'sm:min-w-[24rem]' : 'p-6 sm:min-w-[24rem] bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg'}`}
            >
                <span className="text-lg font-medium">Currently in:</span>
                <Shed
                    period={currentPeriod.period}
                    course={currentPeriod.course}
                    name={currentPeriod.name}
                    teacher={currentPeriod.teacher}
                    room={currentPeriod.room}
                    time1={currentPeriod.time1}
                    time2={currentPeriod.time2}
                    progress={periodProgress}
                    isBuffering={buffering}
                    disableUpdateAnimation
                />
            </div>
        );
    } else {
        return (
            <div className="flex flex-col justify-start gap-4 p-6 w-full sm:min-w-[24rem] bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg">
                <span className="text-lg font-medium text-gray-500 dark:text-gray-400">
                    No current period
                </span>
            </div>
        );
    }
}
