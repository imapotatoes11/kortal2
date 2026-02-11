'use client';

import { useState, useEffect, useRef } from 'react';
import {
    getScheduleForDate as getFallbackScheduleForDate,
    type Period,
    type ScheduleResponse,
} from '@/lib/kalepwa/fallbackSchedule';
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

function getFormattedDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${month}-${day}-${year}`;
}

function normalizePeriod(entry: unknown): Period | null {
    if (!entry || typeof entry !== 'object') return null;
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
    if (!value || typeof value !== 'object') return null;
    const record = value as Record<string, unknown>;
    if (typeof record.date !== 'string') return null;
    if (!Array.isArray(record.periods)) return null;
    const periods: Period[] = [];
    for (const entry of record.periods) {
        const normalized = normalizePeriod(entry);
        if (!normalized) return null;
        periods.push(normalized);
    }
    return { date: record.date, periods } satisfies ScheduleResponse;
}

function schedulesMatch(a: ScheduleResponse, b: ScheduleResponse): boolean {
    if (a.date !== b.date || a.periods.length !== b.periods.length) return false;
    return a.periods.every((period, index) => {
        const other = b.periods[index];
        if (!other) return false;
        return PERIOD_FIELDS.every((field) => period[field] === other[field]);
    });
}

function parseTimeToMinutes(timeStr: string, isPm: boolean): number {
    let [hour, minute] = timeStr
        .replaceAll(/[(AM)(PM)( )]/g, '')
        .split(':')
        .map(Number);
    if (isPm && hour < 12) hour += 12;
    return hour * 60 + minute;
}

export default function ScheduleWidget() {
    const [data, setData] = useState<ScheduleResponse>(() => {
        const today = new Date();
        return getFallbackScheduleForDate(getFormattedDate(today));
    });
    const [buffering, setBuffering] = useState(true);
    const requestIdRef = useRef(0);

    const [currentPeriod, setCurrentPeriod] = useState<Period | null>(null);
    const [periodProgress, setPeriodProgress] = useState(0);
    const [nextPeriod, setNextPeriod] = useState<Period | null>(null);
    const [secondsUntilNext, setSecondsUntilNext] = useState<number | null>(
        null
    );

    useEffect(() => {
        const dateStr = getFormattedDate(new Date());
        const fallback = getFallbackScheduleForDate(dateStr);
        setData(fallback);
        setBuffering(true);

        const requestId = ++requestIdRef.current;
        const url = `https://kaleflake.vercel.app/schedule/get/${dateStr}`;

        axios
            .get(url, { timeout: 5000 })
            .then((res) => {
                if (requestId !== requestIdRef.current) return;
                const normalized = normalizeScheduleResponse(res.data);
                if (normalized && !schedulesMatch(normalized, fallback)) {
                    setData(normalized);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (requestId === requestIdRef.current) setBuffering(false);
            });
    }, []);

    useEffect(() => {
        const compute = () => {
            const now = new Date();
            const nowMinutes = now.getHours() * 60 + now.getMinutes();
            const nowTimestamp =
                now.getHours() * 3600 +
                now.getMinutes() * 60 +
                now.getSeconds();

            let foundCurrent: Period | null = null;
            let foundProgress = 0;
            let foundNext: Period | null = null;
            let nextStart = 0;

            for (const period of data.periods) {
                const isPmStart = period.time1.includes('PM');
                const isPmEnd = period.time2.includes('PM');
                const startMin = parseTimeToMinutes(period.time1, isPmStart);
                const endMin = parseTimeToMinutes(period.time2, isPmEnd);

                if (nowMinutes >= startMin && nowMinutes <= endMin) {
                    foundCurrent = period;
                    foundProgress = (nowMinutes - startMin) / (endMin - startMin);
                }

                const startSec = startMin * 60;
                if (!foundNext && startSec > nowTimestamp) {
                    foundNext = period;
                    nextStart = startSec;
                }
            }

            setCurrentPeriod(foundCurrent);
            setPeriodProgress(foundProgress);
            setNextPeriod(foundNext);
            setSecondsUntilNext(
                foundNext ? nextStart - nowTimestamp : null
            );
        };

        compute();
        const timer = setInterval(compute, 1000);
        return () => clearInterval(timer);
    }, [data]);

    const formatCountdown = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${m}m ${s}s`;
        return `${m}m ${s}s`;
    };

    if (buffering) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <WidgetCard label="Current Period">
                    <div className="animate-pulse space-y-2">
                        <div className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-800" />
                        <div className="h-3 w-24 rounded bg-gray-100 dark:bg-gray-800" />
                    </div>
                </WidgetCard>
                <WidgetCard label="Next Period">
                    <div className="animate-pulse space-y-2">
                        <div className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-800" />
                        <div className="h-3 w-24 rounded bg-gray-100 dark:bg-gray-800" />
                    </div>
                </WidgetCard>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <WidgetCard
                label="Current Period"
                badge={
                    currentPeriod
                        ? `${Math.round(periodProgress * 100)}%`
                        : undefined
                }
            >
                {currentPeriod ? (
                    <div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-base font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                {currentPeriod.name || currentPeriod.course}
                            </span>
                            <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                                P{currentPeriod.period}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {currentPeriod.teacher} · Rm {currentPeriod.room}
                        </p>
                        <p className="mt-1 text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500">
                            {currentPeriod.time1} – {currentPeriod.time2}
                        </p>
                        <div className="mt-3 h-1 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all duration-1000"
                                style={{
                                    width: `${Math.round(periodProgress * 100)}%`,
                                }}
                            />
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No active period
                    </p>
                )}
            </WidgetCard>

            <WidgetCard
                label="Next Period"
                badge={
                    secondsUntilNext !== null
                        ? formatCountdown(secondsUntilNext)
                        : undefined
                }
                badgeMono
            >
                {nextPeriod ? (
                    <div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-base font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                {nextPeriod.name || nextPeriod.course}
                            </span>
                            <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                                P{nextPeriod.period}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {nextPeriod.teacher} · Rm {nextPeriod.room}
                        </p>
                        <p className="mt-1 text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500">
                            {nextPeriod.time1} – {nextPeriod.time2}
                        </p>
                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No more periods today
                    </p>
                )}
            </WidgetCard>
        </div>
    );
}

function WidgetCard({
    label,
    badge,
    badgeMono,
    children,
}: {
    label: string;
    badge?: string;
    badgeMono?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {label}
                </span>
                {badge && (
                    <span
                        className={[
                            'text-[11px] text-gray-400 dark:text-gray-500',
                            badgeMono ? 'font-mono tabular-nums' : 'font-medium',
                        ].join(' ')}
                    >
                        {badge}
                    </span>
                )}
            </div>
            {children}
        </div>
    );
}
