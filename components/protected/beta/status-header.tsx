'use client';

import { useState, useEffect } from 'react';
import { getTodos } from '@/lib/todo';
import { getUpcomingEventsToday, getNextEvent, Event } from '@/lib/trutils';

export default function StatusHeader() {
    const [currentTime, setCurrentTime] = useState<Date>(new Date());
    const [todoCount, setTodoCount] = useState<number | null>(null);
    const [completedCount, setCompletedCount] = useState<number | null>(null);
    const [eventCount, setEventCount] = useState<number | null>(null);
    const [nextEvent, setNextEvent] = useState<Event | null>(null);
    const [timeToNext, setTimeToNext] = useState<number>(0);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        getTodos().then((todos) => {
            setTodoCount(todos.filter((t) => !t.completed).length);
            setCompletedCount(todos.filter((t) => t.completed).length);
        });
        getUpcomingEventsToday().then((events) => {
            setEventCount(events?.length ?? 0);
        });
        getNextEvent().then((event) => {
            setNextEvent(event);
        });
    }, []);

    useEffect(() => {
        if (!nextEvent?.datetime) {
            setTimeToNext(0);
            return;
        }

        const compute = () => {
            const [datePart, timePart] = nextEvent.datetime.split('T');
            const [year, month, day] = datePart.split('-').map(Number);
            const [hour, minute] = (timePart || '00:00').split(':').map(Number);
            const eventTime = new Date(
                year,
                month - 1,
                day,
                hour,
                minute
            ).getTime();
            const diff = eventTime - Date.now();
            setTimeToNext(diff > 0 ? diff : 0);
        };

        compute();
        const timer = setInterval(compute, 1000);
        return () => clearInterval(timer);
    }, [nextEvent]);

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

    const formattedTime = currentTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });

    const formatCountdown = (ms: number) => {
        const totalSec = Math.floor(ms / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m ${s}s`;
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                        {greeting}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formattedDate}
                    </p>
                </div>
                <span className="font-mono text-sm tabular-nums text-gray-400 dark:text-gray-500">
                    {formattedTime}
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricCard
                    label="Open todos"
                    value={todoCount}
                    sublabel={
                        completedCount !== null && completedCount > 0
                            ? `${completedCount} done`
                            : undefined
                    }
                />
                <MetricCard
                    label="Events today"
                    value={eventCount}
                />
                <MetricCard
                    label="Next event"
                    textValue={
                        nextEvent
                            ? nextEvent.name.length > 18
                                ? nextEvent.name.slice(0, 18) + '...'
                                : nextEvent.name
                            : '--'
                    }
                />
                <MetricCard
                    label="Starts in"
                    textValue={
                        timeToNext > 0 ? formatCountdown(timeToNext) : '--'
                    }
                    mono
                />
            </div>
        </div>
    );
}

function MetricCard({
    label,
    value,
    textValue,
    sublabel,
    mono,
}: {
    label: string;
    value?: number | null;
    textValue?: string;
    sublabel?: string;
    mono?: boolean;
}) {
    const displayValue =
        textValue !== undefined
            ? textValue
            : value !== null && value !== undefined
              ? String(value)
              : '--';

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {label}
            </p>
            <p
                className={[
                    'mt-1 text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100',
                    mono ? 'font-mono tabular-nums' : '',
                ].join(' ')}
            >
                {displayValue}
            </p>
            {sublabel && (
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                    {sublabel}
                </p>
            )}
        </div>
    );
}
