'use client';

import { useState, useEffect } from 'react';
import {
    Event,
    getUpcomingEventsToday,
    getUpcomingEventsThisWeek,
} from '@/lib/trutils';
import { Dialog } from '@/components/ui/dialog';
import { EventDetailsModal } from '@/components/protected/event-details-modal';

function formatTime(datetime: string, allDay: boolean): string {
    if (allDay) return 'All day';
    const [datePart, timePart] = datetime.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    const date = new Date(year, month - 1, day, hour, minute);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
}

function formatShortDate(datetime: string): string {
    if (!datetime) return '';
    const datePart = datetime.split('T')[0] || datetime.split(' ')[0];
    const [year, month, day] = datePart.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

export default function EventsWidget() {
    const [todayEvents, setTodayEvents] = useState<Event[] | null>(null);
    const [weekEvents, setWeekEvents] = useState<Event[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        Promise.all([getUpcomingEventsToday(), getUpcomingEventsThisWeek()])
            .then(([today, week]) => {
                setTodayEvents(today || []);
                setWeekEvents(week || []);
            })
            .finally(() => setLoading(false));
    }, []);

    const todayIds = new Set((todayEvents || []).map((e) => e.id));
    const weekOnly = (weekEvents || []).filter((e) => !todayIds.has(e.id));

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Events
                </span>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse h-8 rounded bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : (todayEvents || []).length === 0 &&
              (weekEvents || []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg my-2">
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No upcoming events
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-3 max-h-[320px] overflow-y-auto">
                    {(todayEvents || []).length > 0 && (
                        <div>
                            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                                Today
                            </p>
                            <div className="flex flex-col gap-1">
                                {(todayEvents || []).map((event) => (
                                    <EventRow
                                        key={event.id}
                                        event={event}
                                        showDate={false}
                                        onClick={() => {
                                            setSelectedEvent(event);
                                            setModalOpen(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {weekOnly.length > 0 && (
                        <div>
                            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                                This week
                            </p>
                            <div className="flex flex-col gap-1">
                                {weekOnly.map((event) => (
                                    <EventRow
                                        key={event.id}
                                        event={event}
                                        showDate
                                        onClick={() => {
                                            setSelectedEvent(event);
                                            setModalOpen(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                {selectedEvent && (
                    <EventDetailsModal
                        event={selectedEvent}
                        open={modalOpen}
                        onOpenChange={setModalOpen}
                        showActions
                    />
                )}
            </Dialog>
        </div>
    );
}

function EventRow({
    event,
    showDate,
    onClick,
}: {
    event: Event;
    showDate: boolean;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="flex items-center gap-3 rounded px-2 py-1.5 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors duration-150 group w-full"
        >
            <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500 w-16 shrink-0 text-right">
                {showDate
                    ? formatShortDate(event.datetime)
                    : formatTime(event.datetime, event.all_day)}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
            <span className="text-sm text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate transition-colors duration-150">
                {event.name}
            </span>
            {event.type && (
                <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0 ml-auto">
                    {event.type}
                </span>
            )}
        </button>
    );
}
