'use client';
import { deleteEventAction } from '@/app/actions';

import { useState, useEffect } from 'react';
import {
    Event,
    getUpcomingEventsToday,
    getUpcomingEventsThisWeek,
    getAllEvents,
} from '@/lib/trutils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EventDetailsModal } from '@/components/protected/event-details-modal';
import NewEventDialog from '@/components/new-event-dialog';
import { EllipsisIcon, PlusIcon } from 'lucide-react';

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
    const [allEvents, setAllEvents] = useState<Event[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);
    const [newEventOpen, setNewEventOpen] = useState(false);

    async function refresh() {
        setLoading(true);
        try {
            const [today, week, all] = await Promise.all([
                getUpcomingEventsToday(),
                getUpcomingEventsThisWeek(),
                getAllEvents(),
            ]);
            setTodayEvents(today || []);
            setWeekEvents(week || []);
            setAllEvents(all || []);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refresh();
    }, []);

    const todayIds = new Set((todayEvents || []).map((e) => e.id));
    const weekOnly = (weekEvents || []).filter((e) => !todayIds.has(e.id));

    async function handleDelete(id: string) {
        const formData = new FormData();
        formData.append('eventId', id);
        await deleteEventAction(formData);
        await refresh();
        setSelectedEvent(null);
        setManageOpen(false);
    }

    const now = new Date();
    const pastEvents =
        (allEvents || []).filter((e) => {
            const eventDate = new Date(e.datetime);
            return eventDate < now;
        }) || [];

    async function handleDeletePastEvents() {
        for (const event of pastEvents) {
            const formData = new FormData();
            formData.append('eventId', event.id);
            await deleteEventAction(formData);
        }
        await refresh();
    }

    return (
        <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    Events
                </span>
                <div className="flex items-center gap-0.5">
                    <button
                        onClick={() => setNewEventOpen(true)}
                        className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150"
                    >
                        <PlusIcon size={14} />
                    </button>
                    <Dialog
                        open={manageOpen}
                        onOpenChange={(open) => {
                            setManageOpen(open);
                            if (!open) setSelectedEvent(null);
                        }}
                    >
                        <DialogTrigger asChild>
                            <button className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                                <EllipsisIcon size={14} />
                            </button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
                            <DialogHeader>
                                <DialogTitle>Manage Events</DialogTitle>
                                <DialogDescription>
                                    View, edit, or delete all events.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                                {(allEvents || []).length === 0 ? (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                        No events yet.
                                    </p>
                                ) : (
                                    (allEvents || []).map((event) => {
                                        const eventDate = new Date(
                                            event.datetime
                                        );
                                        const isPast = eventDate < now;
                                        return (
                                            <div
                                                key={event.id}
                                                className="rounded-lg border border-gray-200 dark:border-gray-800 p-3"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <p
                                                                className={[
                                                                    'font-medium text-sm',
                                                                    isPast
                                                                        ? 'opacity-60'
                                                                        : '',
                                                                ].join(' ')}
                                                            >
                                                                {event.name}
                                                            </p>
                                                            {isPast && (
                                                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                                                    Past
                                                                </span>
                                                            )}
                                                        </div>
                                                        {event.type && (
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                                {event.type}
                                                            </p>
                                                        )}
                                                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                                            {formatShortDate(
                                                                event.datetime
                                                            )}{' '}
                                                            at{' '}
                                                            {formatTime(
                                                                event.datetime,
                                                                event.all_day
                                                            )}
                                                        </p>
                                                        {event.location && (
                                                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                                                {event.location}
                                                            </p>
                                                        )}
                                                        <div className="mt-2 flex items-center gap-2">
                                                            <Button
                                                                variant="secondary"
                                                                size="sm"
                                                                className="h-7 text-xs"
                                                                onClick={() => {
                                                                    setSelectedEvent(
                                                                        event
                                                                    );
                                                                    setModalOpen(
                                                                        true
                                                                    );
                                                                }}
                                                            >
                                                                View
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                className="h-7 text-xs"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        event.id
                                                                    )
                                                                }
                                                            >
                                                                Delete
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <DialogFooter className="flex-row gap-2 sm:justify-between">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDeletePastEvents}
                                    disabled={pastEvents.length === 0}
                                >
                                    Delete past events ({pastEvents.length})
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse h-8 rounded-md bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : (todayEvents || []).length === 0 &&
              (weekEvents || []).length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                    No upcoming events
                </p>
            ) : (
                <div className="flex flex-col gap-3 max-h-[280px] overflow-y-auto">
                    {(todayEvents || []).length > 0 && (
                        <div>
                            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                                Today
                            </p>
                            <div className="flex flex-col gap-0.5">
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
                            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                                This week
                            </p>
                            <div className="flex flex-col gap-0.5">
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

            {selectedEvent && (
                <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                    <EventDetailsModal
                        event={selectedEvent}
                        open={modalOpen}
                        onOpenChange={(open) => {
                            setModalOpen(open);
                            if (!open) {
                                refresh();
                            }
                        }}
                        showActions
                    />
                </Dialog>
            )}

            <NewEventDialog
                open={newEventOpen}
                onOpenChange={(open) => {
                    setNewEventOpen(open);
                    if (!open) {
                        refresh();
                    }
                }}
            />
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
            className="flex items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors duration-150 group w-full"
        >
            <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500 w-16 shrink-0 text-right">
                {showDate
                    ? formatShortDate(event.datetime)
                    : formatTime(event.datetime, event.all_day)}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0" />
            <span className="text-sm text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate transition-colors duration-150">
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
