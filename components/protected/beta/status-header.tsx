'use client';

import { useState, useEffect, useRef } from 'react';
import { getScheduleForDate as getFallbackScheduleForDate, type Period, type ScheduleResponse } from '@/lib/kalepwa/fallbackSchedule';
import axios from 'axios';
import { Clock } from 'lucide-react';
import NumberFlow from '@number-flow/react';

const PERIOD_FIELDS: (keyof Period)[] = [
    'period', 'course', 'name', 'teacher', 'room', 'time1', 'time2',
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
        period: typeof record.period === 'string' ? record.period : typeof record.period === 'number' ? String(record.period) : '',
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
    let [hour, minute] = timeStr.replaceAll(/[(AM)(PM)( )]/g, '').split(':').map(Number);
    if (isPm && hour < 12) hour += 12;
    return hour * 60 + minute;
}

export default function StatusHeader() {
    const [currentTime, setCurrentTime] = useState<Date>(new Date());

    const [scheduleData, setScheduleData] = useState<ScheduleResponse | null>(null);
    const requestIdRef = useRef(0);

    const [currentPeriodInfo, setCurrentPeriodInfo] = useState<{
        title: string;
        countdown: number;
        progress: number;
    } | null>(null);

    const [nextPeriodInfo, setNextPeriodInfo] = useState<{
        title: string;
        countdown: number;
    } | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const dateStr = getFormattedDate(new Date());
        const fallback = getFallbackScheduleForDate(dateStr);
        setScheduleData(fallback);

        const requestId = ++requestIdRef.current;
        const url = `https://kaleflake.vercel.app/schedule/get/${dateStr}`;

        axios.get(url, { timeout: 5000 }).then((res) => {
            if (requestId !== requestIdRef.current) return;
            const normalized = normalizeScheduleResponse(res.data);
            if (normalized && !schedulesMatch(normalized, fallback)) {
                setScheduleData(normalized);
            }
        }).catch(() => {});
    }, []);

    useEffect(() => {
        const compute = () => {
            const now = new Date();
            const nowTimestamp = now.getTime();

            let foundCurrentPeriod: Period | null = null;
            let foundNextPeriod: Period | null = null;
            let nextPeriodStartMs: number | null = null;

            if (scheduleData) {
                const nowMinutes = now.getHours() * 60 + now.getMinutes();
                const todayMidnightMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

                for (const period of scheduleData.periods) {
                    const isPmStart = period.time1.includes('PM');
                    const isPmEnd = period.time2.includes('PM');
                    const startMin = parseTimeToMinutes(period.time1, isPmStart);
                    const endMin = parseTimeToMinutes(period.time2, isPmEnd);

                    if (nowMinutes >= startMin && nowMinutes <= endMin) {
                        foundCurrentPeriod = period;
                    }

                    const startMs = todayMidnightMs + startMin * 60 * 1000;
                    if (!foundNextPeriod && startMs > nowTimestamp) {
                        foundNextPeriod = period;
                        nextPeriodStartMs = startMs;
                    }
                }
            }

            if (foundCurrentPeriod) {
                const isPmStart = foundCurrentPeriod.time1.includes('PM');
                const isPmEnd = foundCurrentPeriod.time2.includes('PM');
                const startMin = parseTimeToMinutes(foundCurrentPeriod.time1, isPmStart);
                const endMin = parseTimeToMinutes(foundCurrentPeriod.time2, isPmEnd);
                const todayMidnightMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
                const startMs = todayMidnightMs + startMin * 60 * 1000;
                const endMs = todayMidnightMs + endMin * 60 * 1000;
                const totalDuration = endMs - startMs;
                const elapsed = nowTimestamp - startMs;
                const progress = totalDuration > 0 ? Math.min(1, Math.max(0, elapsed / totalDuration)) : 0;
                const remaining = endMs - nowTimestamp;
                setCurrentPeriodInfo({
                    title: `P${foundCurrentPeriod.period}: ${foundCurrentPeriod.name || foundCurrentPeriod.course}`,
                    countdown: remaining > 0 ? remaining : 0,
                    progress,
                });
            } else {
                setCurrentPeriodInfo(null);
            }

            if (foundNextPeriod && nextPeriodStartMs) {
                setNextPeriodInfo({
                    title: `P${foundNextPeriod.period}: ${foundNextPeriod.name || foundNextPeriod.course}`,
                    countdown: nextPeriodStartMs - nowTimestamp,
                });
            } else {
                setNextPeriodInfo(null);
            }
        };

        compute();
        const timer = setInterval(compute, 1000);
        return () => clearInterval(timer);
    }, [scheduleData]);

    const greeting = (() => {
        const hour = currentTime.getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    })();

    const formattedDate = currentTime.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    const clockHour = currentTime.getHours() % 12 || 12;
    const clockMinute = currentTime.getMinutes();
    const clockSecond = currentTime.getSeconds();
    const clockAmPm = currentTime.getHours() >= 12 ? 'PM' : 'AM';

    const isLateStart = scheduleData?.periods.some(p => p.time1 === '9:55 AM');

    function countdownParts(ms: number) {
        const totalSec = Math.floor(ms / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        return { h, m, s };
    }

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <div>
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                        {greeting}
                    </h1>
                    {isLateStart && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-900/30 dark:text-amber-400 dark:ring-amber-500/20">
                            <Clock size={10} className="stroke-[3px]" />
                            Late Start
                        </span>
                    )}
                </div>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {formattedDate} &middot; <span className="tabular-nums"><NumberFlow value={clockHour} />{':'}<NumberFlow value={clockMinute} format={{ minimumIntegerDigits: 2 }} />{':'}<NumberFlow value={clockSecond} format={{ minimumIntegerDigits: 2 }} />{' '}{clockAmPm}</span>
                </p>
            </div>

            {(currentPeriodInfo || nextPeriodInfo) && (
                <div className="flex flex-row gap-3">
                    {currentPeriodInfo && (() => {
                        const cdParts = countdownParts(currentPeriodInfo.countdown);
                        return (
                            <div className="relative flex flex-col bg-indigo-50 dark:bg-indigo-950/40 px-4 pt-3 pb-0 rounded-lg border border-indigo-200 dark:border-indigo-800 min-w-[180px] overflow-hidden">
                                <div className="flex items-center gap-2">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                    </span>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                        Now &middot; Period
                                    </p>
                                </div>
                                <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-[220px]">
                                    {currentPeriodInfo.title}
                                </p>
                                <div className="mt-1 mb-3 flex items-baseline gap-1.5">
                                    <span className="text-xs text-indigo-500 dark:text-indigo-400">Ends in</span>
                                    <span className="text-base font-mono font-medium tabular-nums text-gray-900 dark:text-gray-100 inline-flex items-baseline">
                                        {cdParts.h > 0 && (
                                            <><NumberFlow value={cdParts.h} trend={-1} /><span>h&nbsp;</span></>
                                        )}
                                        <NumberFlow value={cdParts.m} trend={-1} />
                                        <span>m&nbsp;</span>
                                        <NumberFlow value={cdParts.s} trend={-1} />
                                        <span>s</span>
                                    </span>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-100 dark:bg-indigo-900/50">
                                    <div
                                        className="h-full bg-indigo-500 dark:bg-indigo-400 transition-all duration-1000 ease-linear"
                                        style={{ width: `${Math.round(currentPeriodInfo.progress * 100)}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })()}

                    {nextPeriodInfo && (() => {
                        const cdParts = countdownParts(nextPeriodInfo.countdown);
                        return (
                            <div className="flex flex-col bg-gray-50 dark:bg-gray-900 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 min-w-[180px]">
                                <div className="flex items-center gap-2">
                                    <span className="relative flex h-2 w-2">
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-400 dark:bg-gray-500"></span>
                                    </span>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                        Up Next &middot; Period
                                    </p>
                                </div>
                                <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-[220px]">
                                    {nextPeriodInfo.title}
                                </p>
                                <div className="mt-1 flex items-baseline gap-1.5">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">Starts in</span>
                                    <span className="text-base font-mono font-medium tabular-nums text-gray-700 dark:text-gray-300 inline-flex items-baseline">
                                        {cdParts.h > 0 && (
                                            <><NumberFlow value={cdParts.h} trend={-1} /><span>h&nbsp;</span></>
                                        )}
                                        <NumberFlow value={cdParts.m} trend={-1} />
                                        <span>m&nbsp;</span>
                                        <NumberFlow value={cdParts.s} trend={-1} />
                                        <span>s</span>
                                    </span>
                                </div>
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
}