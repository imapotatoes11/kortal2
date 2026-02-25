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
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from 'lucide-react';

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

    const [fullOpen, setFullOpen] = useState(false);
    const [browseDate, setBrowseDate] = useState<Date>(new Date());
    const [browseData, setBrowseData] = useState<ScheduleResponse | null>(
        null
    );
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

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Today's Schedule
                </span>
                <button
                    onClick={handleOpenFull}
                    className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150"
                    title="View full schedule"
                >
                    <ExpandIcon size={14} />
                </button>
            </div>
            
            {buffering && data.periods.length === 0 ? (
                 <div className="animate-pulse space-y-2">
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-800" />
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-800" />
                </div>
            ) : data.periods.length > 0 ? (
                <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto">
                    {data.periods.map(period => (
                        <div key={period.period} className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-gray-400 dark:text-gray-500 w-5 text-right">P{period.period}</span>
                                <span className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{period.name || period.course}</span>
                            </div>
                            <span className="font-mono text-[11px] text-gray-500 dark:text-gray-400 sm:ml-auto pl-7 sm:pl-0 whitespace-nowrap">
                                {period.time1} - {period.time2}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg my-2">
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No school today
                    </p>
                </div>
            )}

            <Dialog open={fullOpen} onOpenChange={setFullOpen}>
                <DialogContent className="w-[95vw] max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Full Schedule</DialogTitle>
                        <DialogDescription>
                            View the complete schedule for any day.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex items-center justify-between mb-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDateNav(-1)}
                        >
                            <ChevronLeftIcon size={16} />
                        </Button>
                        <span className="text-sm font-medium">
                            {formatDateDisplay(browseDate)}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDateNav(1)}
                        >
                            <ChevronRightIcon size={16} />
                        </Button>
                    </div>

                    {browseLoading && !browseData ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="animate-pulse h-16 rounded bg-gray-100 dark:bg-gray-800"
                                />
                            ))}
                        </div>
                    ) : browseData && browseData.periods.length > 0 ? (
                        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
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
                                        className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 flex items-start justify-between gap-4"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                                                    P{period.period}
                                                </span>
                                                <span className="font-semibold text-sm">
                                                    {period.name ||
                                                        period.course}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                {period.teacher} · Rm{' '}
                                                {period.room}
                                            </p>
                                            <p className="text-xs font-mono text-gray-400 dark:text-gray-500 mt-0.5">
                                                {period.course.toUpperCase()}
                                            </p>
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

                    <div className="flex justify-center pt-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setBrowseDate(new Date());
                                fetchBrowseSchedule(new Date());
                            }}
                        >
                            Today
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}