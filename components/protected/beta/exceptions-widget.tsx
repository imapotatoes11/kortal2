'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ScheduleException } from '@/lib/schedule-exceptions';
import { getScheduleExceptions } from '@/lib/schedule-exceptions';

function formatDisplayDate(mmddyy: string): string {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return mmddyy;
    const [mm, dd, yy] = parts.map(Number);
    const date = new Date(2000 + yy, mm - 1, dd);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

function daysUntil(mmddyy: string): number {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return Infinity;
    const [mm, dd, yy] = parts.map(Number);
    const excDate = new Date(2000 + yy, mm - 1, dd);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil(
        (excDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
}

export default function ExceptionsWidget() {
    const [exceptions, setExceptions] = useState<ScheduleException[] | null>(
        null
    );
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getScheduleExceptions()
            .then(setExceptions)
            .finally(() => setLoading(false));
    }, []);

    const upcoming = useMemo(() => {
        if (!exceptions) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return exceptions.filter((exc) => {
            const parts = exc.date_mmddyy.split('-');
            if (parts.length !== 3) return false;
            const [mm, dd, yy] = parts.map(Number);
            const excDate = new Date(2000 + yy, mm - 1, dd);
            return excDate >= today;
        });
    }, [exceptions]);

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                        Schedule Exceptions
                    </span>
                    {!loading && upcoming.length > 0 && (
                        <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500">
                            {upcoming.length}
                        </span>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse h-8 rounded bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : upcoming.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                    No upcoming exceptions
                </p>
            ) : (
                <div className="flex flex-col gap-1 max-h-[240px] overflow-y-auto">
                    {upcoming.map((exc) => {
                        const days = daysUntil(exc.date_mmddyy);
                        return (
                            <div
                                key={exc.id}
                                className="flex items-center gap-3 rounded px-2 py-1.5"
                            >
                                <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500 w-20 shrink-0">
                                    {formatDisplayDate(exc.date_mmddyy)}
                                </span>
                                <span className="text-sm text-gray-900 dark:text-gray-100 truncate flex-1">
                                    {exc.reason}
                                </span>
                                <span
                                    className={[
                                        'text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0',
                                        exc.empty
                                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                            : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300',
                                    ].join(' ')}
                                >
                                    {exc.empty ? 'Day off' : 'Modified'}
                                </span>
                                {days <= 3 && days >= 0 && (
                                    <span className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-gray-500 shrink-0">
                                        {days === 0
                                            ? 'today'
                                            : days === 1
                                              ? 'tmrw'
                                              : `${days}d`}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
