'use client';

import { useState } from 'react';
import {
    Event,
    getUpcomingEventsToday,
    getUpcomingEventsThisWeek,
} from '@/lib/trutils';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { EventDetailsModal } from './event-details-modal';

interface EventCardProps {
    event: Event;
}

export function EventCard({ event }: EventCardProps) {
    const [open, setOpen] = useState(false);

    const formatDateTime = (datetime: string, allDay: boolean) => {
        if (allDay) return 'All Day';
        // Parse as local time by splitting the string and constructing Date manually
        const [datePart, timePart] = datetime.split('T');
        const [year, month, day] = datePart.split('-').map(Number);
        const [hour, minute] = timePart.split(':').map(Number);
        const date = new Date(year, month - 1, day, hour, minute);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    // Return a short formatted date, e.g., "Dec 31"
    const formatShortDate = (datetime: string) => {
        if (!datetime) return '';
        const datePart = datetime.split('T')[0] || datetime.split(' ')[0];
        const [year, month, day] = datePart.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-gray-800
                   bg-gray-50 dark:bg-gray-900 hover:bg-white dark:hover:bg-gray-800
                   transition-colors duration-150 group shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <h3 className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                {event.name}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {formatShortDate(event.datetime)}{' '}
                                {formatDateTime(event.datetime, event.all_day)}
                            </p>
                        </div>
                        <div className="ml-4 flex items-center text-gray-400 dark:text-gray-600">
                            {/*<CalendarIcon className="h-4 w-4" />*/}
                            {event.type}
                        </div>
                    </div>
                </button>
            </DialogTrigger>
            <EventDetailsModal
                event={event}
                open={open}
                onOpenChange={setOpen}
                showActions={true}
            />
        </Dialog>
    );
}

export function UpcomingEventsToday() {
    const [events, setEvents] = useState<Event[] | null>(null);
    const [loading, setLoading] = useState(true);

    useState(() => {
        getUpcomingEventsToday().then((data) => {
            setEvents(data || []);
            setLoading(false);
        });
    });

    if (loading) {
        return (
            <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Today's Events
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading...
                </p>
            </div>
        );
    }

    if (!events || events.length === 0) {
        return (
            <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Today's Events
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    No events scheduled for today
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Today's Events
            </h2>
            <div className="flex flex-col gap-2">
                {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}
            </div>
        </div>
    );
}

export function UpcomingEventsThisWeek() {
    const [events, setEvents] = useState<Event[] | null>(null);
    const [loading, setLoading] = useState(true);

    useState(() => {
        getUpcomingEventsThisWeek().then((data) => {
            setEvents(data || []);
            setLoading(false);
        });
    });

    if (loading) {
        return (
            <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    This Week's Events
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading...
                </p>
            </div>
        );
    }

    if (!events || events.length === 0) {
        return (
            <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    This Week's Events
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    No events scheduled for this week
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 p-6 w-full rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                This Week's Events
            </h2>
            <div className="flex flex-col gap-2">
                {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}
            </div>
        </div>
    );
}
