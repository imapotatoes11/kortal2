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

function getFormattedSeconds(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    // return `${hrs}hr${hrs > 1 ? "s" : ""} ${mins}m ${secs}s`;
    let parts: string[] = [];
    if (hrs > 0) {
        parts.push(`${hrs}hr${hrs > 1 ? 's' : ''}`);
    }
    if (mins > 0 || hrs > 0) {
        parts.push(`${mins}m`);
    }
    parts.push(`${secs}s`);
    return parts.join(' ');
}

export default function NextPeriod({ special = false }: { special?: boolean }) {
    const currentDate = new Date();
    const [error, setError] = useState<string | null>(null);
    const [buffering, setBuffering] = useState(true);
    const requestIdRef = useRef(0);
    const [data, setData] = useState<ScheduleResponse>(() => {
        const today = new Date();
        const formatted = getFormattedDate(today);
        return getFallbackScheduleForDate(formatted);
    });

    const [nextPeriod, setNextPeriod] = useState<Period | null>(null);
    const [secondsUntilNextPeriod, setSecondsUntilNextPeriod] = useState<
        number | null
    >(null);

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

    // Compute next period and countdown
    useEffect(() => {
        const compute = () => {
            const now = new Date();
            const nowTimestamp =
                now.getHours() * 3600 +
                now.getMinutes() * 60 +
                now.getSeconds();

            let upcoming: Period | null = null;
            let startTimestamp = 0;

            for (const period of data.periods) {
                // Parse start time (time1) into a timestamp (seconds since midnight)
                let [startHour, startMinute] = period.time1
                    .replaceAll(/[(AM)(PM)( )]/g, '')
                    .split(':')
                    .map(Number);
                if (period.time1.includes('PM') && startHour < 12) {
                    startHour += 12;
                }

                const periodStart = startHour * 3600 + startMinute * 60;
                if (periodStart > nowTimestamp) {
                    upcoming = period;
                    startTimestamp = periodStart;
                    break;
                }
            }

            setNextPeriod(upcoming);
            if (upcoming) {
                setSecondsUntilNextPeriod(startTimestamp - nowTimestamp);
            } else {
                setSecondsUntilNextPeriod(null);
            }
        };

        // Initial computation
        compute();

        // Update every second
        const intervalId = setInterval(compute, 1000);
        return () => clearInterval(intervalId);
    }, [data]);

    if (nextPeriod && secondsUntilNextPeriod != null) {
        return (
            <div
                className={`flex flex-col justify-start gap-4 w-full ${special ? 'sm:min-w-[24rem]' : 'p-6 sm:min-w-[24rem] bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg'}`}
            >
                <span className="font-medium">
                    Next period in {getFormattedSeconds(secondsUntilNextPeriod)}
                    :
                </span>
                <Shed
                    period={nextPeriod.period}
                    course={nextPeriod.course}
                    name={nextPeriod.name}
                    teacher={nextPeriod.teacher}
                    room={nextPeriod.room}
                    time1={nextPeriod.time1}
                    time2={nextPeriod.time2}
                    isBuffering={buffering}
                    disableUpdateAnimation
                />
            </div>
        );
    } else {
        return (
            <div className="flex flex-col justify-start gap-4 p-6 w-full sm:min-w-[24rem] bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg">
                <span className="text-lg font-medium text-gray-500 dark:text-gray-400">
                    No more periods for today
                </span>
            </div>
        );
    }
}
