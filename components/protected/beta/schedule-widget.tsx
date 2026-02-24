'use client';

import { useState, useEffect, useRef } from 'react';
import {
    getScheduleForDate as getFallbackScheduleForDate,
    type Period,
    type ScheduleResponse,
} from '@/lib/kalepwa/fallbackSchedule';
import axios from 'axios';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon } from 'lucide-react';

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
    if (a.date !== b.date || a.periods.length !== b.periods.length)
        return false;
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

function addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

function formatDateDisplay(date: Date): string {
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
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

    const [fullOpen, setFullOpen] = useState(false);
    const [browseDate, setBrowseDate] = useState<Date>(new Date());
    const [browseData, setBrowseData] = useState<ScheduleResponse | null>(null);
    const [browseLoading, setBrowseLoading] = useState(false);
    const browseIdRef = useRef(0);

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
                    foundProgress =
                        (nowMinutes - startMin) / (endMin - startMin);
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
            setSecondsUntilNext(foundNext ? nextStart - nowTimestamp : null);
        };

        compute();
        const timer = setInterval(compute, 1000);
        return () => clearInterval(timer);
    }, [data]);

    function fetchBrowseSchedule(date: Date) {
        const dateStr = getFormattedDate(date);
        const fallback = getFallbackScheduleForDate(dateStr);
        setBrowseData(fallback);
        setBrowseLoading(true);

        const reqId = ++browseIdRef.current;
        const url = `https://kaleflake.vercel.app/schedule/get/${dateStr}`;
        axios
            .get(url, { timeout: 5000 })
            .then((res) => {
                if (reqId !== browseIdRef.current) return;
                const normalized = normalizeScheduleResponse(res.data);
                if (normalized && !schedulesMatch(normalized, fallback)) {
                    setBrowseData(normalized);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (reqId === browseIdRef.current) setBrowseLoading(false);
            });
    }

    function handleOpenFull() {
        setBrowseDate(new Date());
        fetchBrowseSchedule(new Date());
        setFullOpen(true);
    }

    function handleDateNav(offset: number) {
        const next = addDays(browseDate, offset);
        setBrowseDate(next);
        fetchBrowseSchedule(next);
    }

    function handleGoToday() {
        setBrowseDate(new Date());
        fetchBrowseSchedule(new Date());
    }

    const formatCountdown = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${m}m ${s}s`;
        return `${m}m ${s}s`;
    };

    const progressPct = Math.round(periodProgress * 100);

    if (buffering) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PeriodCard label="Current Period">
                    <div className="animate-pulse space-y-2">
                        <div className="h-5 w-36 rounded-md bg-gray-100 dark:bg-gray-800" />
                        <div className="h-3 w-28 rounded-md bg-gray-100 dark:bg-gray-800" />
                        <div className="mt-3 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-800" />
                    </div>
                </PeriodCard>
                <PeriodCard label="Next Period">
                    <div className="animate-pulse space-y-2">
                        <div className="h-5 w-36 rounded-md bg-gray-100 dark:bg-gray-800" />
                        <div className="h-3 w-28 rounded-md bg-gray-100 dark:bg-gray-800" />
                    </div>
                </PeriodCard>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PeriodCard label="Current Period" active={!!currentPeriod}>
                    {currentPeriod ? (
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                    {currentPeriod.name || currentPeriod.course}
                                </span>
                                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                                    P{currentPeriod.period}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {currentPeriod.teacher} · Rm{' '}
                                {currentPeriod.room}
                            </p>
                            <p className="mt-0.5 text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500">
                                {currentPeriod.time1} – {currentPeriod.time2}
                            </p>
                            <div className="mt-3">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500">
                                        Progress
                                    </span>
                                    <span className="text-[10px] font-mono tabular-nums text-indigo-500 dark:text-indigo-400">
                                        {progressPct}%
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-indigo-500 transition-all duration-1000"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-gray-500">
                            No active period
                        </p>
                    )}
                </PeriodCard>

                <PeriodCard
                    label="Next Period"
                    action={
                        <button
                            onClick={handleOpenFull}
                            className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150"
                            title="View full schedule"
                        >
                            <CalendarIcon size={12} />
                        </button>
                    }
                >
                    {nextPeriod ? (
                        <div>
                            {secondsUntilNext !== null && (
                                <p className="text-[11px] font-mono tabular-nums text-indigo-500 dark:text-indigo-400 mb-1.5">
                                    in {formatCountdown(secondsUntilNext)}
                                </p>
                            )}
                            <div className="flex items-baseline gap-2">
                                <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                    {nextPeriod.name || nextPeriod.course}
                                </span>
                                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                                    P{nextPeriod.period}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {nextPeriod.teacher} · Rm {nextPeriod.room}
                            </p>
                            <p className="mt-0.5 text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500">
                                {nextPeriod.time1} – {nextPeriod.time2}
                            </p>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-gray-500">
                            No more periods today
                        </p>
                    )}
                </PeriodCard>
            </div>

            <Dialog open={fullOpen} onOpenChange={setFullOpen}>
                <DialogContent className="w-[95vw] max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Full Schedule</DialogTitle>
                        <DialogDescription>
                            View the complete schedule for any day.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleGoToday}
                            className="text-xs h-7 px-2"
                        >
                            Today
                        </Button>
                        <div className="flex items-center gap-1 ml-auto">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDateNav(-1)}
                                className="h-7 w-7 p-0"
                            >
                                <ChevronLeftIcon size={14} />
                            </Button>
                            <span className="text-sm font-medium w-32 text-center tabular-nums">
                                {formatDateDisplay(browseDate)}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDateNav(1)}
                                className="h-7 w-7 p-0"
                            >
                                <ChevronRightIcon size={14} />
                            </Button>
                        </div>
                    </div>

                    {browseLoading && !browseData ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="animate-pulse h-14 rounded-lg bg-gray-100 dark:bg-gray-800"
                                />
                            ))}
                        </div>
                    ) : browseData && browseData.periods.length > 0 ? (
                        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                            {browseData.periods.map((period) => {
                                const isNoSchool = period.name === 'NO SCHOOL';
                                if (isNoSchool) {
                                    return (
                                        <div
                                            key={period.period}
                                            className="rounded-lg border border-gray-200 dark:border-gray-800 p-4"
                                        >
                                            <p className="font-semibold">
                                                NO SCHOOL
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                {period.teacher}
                                            </p>
                                        </div>
                                    );
                                }
                                return (
                                    <div
                                        key={period.period}
                                        className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 flex items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            <span className="text-[11px] font-mono text-gray-400 dark:text-gray-500 shrink-0 w-5">
                                                P{period.period}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="font-medium text-sm truncate">
                                                    {period.name ||
                                                        period.course}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {period.teacher} · Rm{' '}
                                                    {period.room}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-mono tabular-nums text-gray-500 dark:text-gray-400 shrink-0 text-right">
                                            {period.time1}
                                            <br />
                                            {period.time2}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                            No schedule data available for this date.
                        </p>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

function PeriodCard({
    label,
    active,
    action,
    children,
}: {
    label: string;
    active?: boolean;
    action?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div
            className={[
                'rounded-lg border p-4 transition-colors duration-200',
                active
                    ? 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-gray-200 dark:border-gray-800',
            ].join(' ')}
        >
            <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    {label}
                </span>
                {action}
            </div>
            {children}
        </div>
    );
}
