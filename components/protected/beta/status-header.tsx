'use client';

import { useState, useEffect } from 'react';
import { getTodos } from '@/lib/todo';
import { getUpcomingEventsToday } from '@/lib/trutils';

export default function StatusHeader() {
    const [currentTime, setCurrentTime] = useState<Date>(new Date());
    const [todoCount, setTodoCount] = useState<number | null>(null);
    const [eventCount, setEventCount] = useState<number | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        getTodos().then((todos) => {
            setTodoCount(todos.filter((t) => !t.completed).length);
        });
        getUpcomingEventsToday().then((events) => {
            setEventCount(events?.length ?? 0);
        });
    }, []);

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

    return (
        <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
                <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                    {greeting}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formattedDate}
                    </p>
                    {todoCount !== null && todoCount > 0 && (
                        <span className="text-[11px] text-gray-400 dark:text-gray-500">
                            {todoCount} open todo{todoCount !== 1 ? 's' : ''}
                        </span>
                    )}
                    {eventCount !== null && eventCount > 0 && (
                        <span className="text-[11px] font-medium text-indigo-500 dark:text-indigo-400">
                            {eventCount} event{eventCount !== 1 ? 's' : ''}{' '}
                            today
                        </span>
                    )}
                </div>
            </div>
            <span className="font-mono text-sm tabular-nums text-gray-400 dark:text-gray-500 shrink-0 pt-0.5">
                {formattedTime}
            </span>
        </div>
    );
}
