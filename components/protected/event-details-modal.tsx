'use client';

import { useState } from 'react';
import { deleteEventAction, updateEventAction } from '@/app/actions';
import { Event } from '@/lib/trutils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CalendarIcon, MapPin, Info } from 'lucide-react';

interface EventDetailsModalProps {
    event: Event;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    showActions?: boolean; // Control whether to show edit/delete buttons
}

export function EventDetailsModal({
    event,
    open,
    onOpenChange,
    showActions = true,
}: EventDetailsModalProps) {
    const [allDay, setAllDay] = useState(event.all_day);
    const [editOpen, setEditOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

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

    const formatFullDate = (datetime: string) => {
        // Parse as local time by splitting the string
        const datePart = datetime.split('T')[0] || datetime.split(' ')[0];
        const [year, month, day] = datePart.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getDateValue = (datetime: string) => {
        if (!datetime) return '';
        const splitter = datetime.includes('T') ? 'T' : ' ';
        return datetime.split(splitter)[0];
    };

    const getTimeValue = (datetime: string) => {
        if (!datetime) return '';
        const splitter = datetime.includes('T') ? 'T' : ' ';
        const timePart = datetime.split(splitter)[1];
        if (!timePart) return '';
        return timePart.slice(0, 5);
    };

    const dateValue = getDateValue(event.datetime);
    const timeValue = getTimeValue(event.datetime);

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">
                            {event.name}
                        </DialogTitle>
                        <DialogDescription className="text-base text-gray-600 dark:text-gray-400">
                            {event.type}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                        {/* Date and Time */}
                        <div className="flex items-start gap-3">
                            <CalendarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                    {formatFullDate(event.datetime)}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {formatDateTime(
                                        event.datetime,
                                        event.all_day
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Location */}
                        {event.location && (
                            <div className="flex items-start gap-3">
                                <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-900 dark:text-gray-100">
                                        {event.location}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        {event.description && (
                            <div className="flex items-start gap-3">
                                <Info className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                                        {event.description}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {showActions && (
                        <div className="">
                            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                                <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle className="text-xl font-semibold">
                                            Edit {event.name}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form
                                        action={updateEventAction}
                                        method="post"
                                        className="mt-3 flex flex-col gap-3"
                                    >
                                        <input
                                            type="hidden"
                                            name="eventId"
                                            value={event.id}
                                        />
                                        <div>
                                            <label
                                                htmlFor={`event-name-${event.id}`}
                                                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                Name
                                            </label>
                                            <input
                                                id={`event-name-${event.id}`}
                                                name="eventName"
                                                type="text"
                                                defaultValue={event.name}
                                                required
                                                className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                htmlFor={`event-type-${event.id}`}
                                                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                Type
                                            </label>
                                            <input
                                                id={`event-type-${event.id}`}
                                                name="eventType"
                                                type="text"
                                                defaultValue={event.type}
                                                required
                                                className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                htmlFor={`event-date-${event.id}`}
                                                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                Date
                                            </label>
                                            <input
                                                id={`event-date-${event.id}`}
                                                name="eventDate"
                                                type="date"
                                                defaultValue={dateValue}
                                                required
                                                className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                            />
                                        </div>
                                        {!allDay && (
                                            <div>
                                                <label
                                                    htmlFor={`event-time-${event.id}`}
                                                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                                >
                                                    Time
                                                </label>
                                                <input
                                                    id={`event-time-${event.id}`}
                                                    name="eventTime"
                                                    type="time"
                                                    defaultValue={timeValue}
                                                    required
                                                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                                />
                                            </div>
                                        )}
                                        <div>
                                            <label className="inline-flex items-center text-sm text-gray-700 dark:text-gray-300">
                                                <input
                                                    type="checkbox"
                                                    name="eventAllDay"
                                                    className="mr-2"
                                                    defaultChecked={allDay}
                                                    onChange={(e) =>
                                                        setAllDay(
                                                            e.target.checked
                                                        )
                                                    }
                                                />
                                                All Day
                                            </label>
                                        </div>
                                        <div>
                                            <label
                                                htmlFor={`event-location-${event.id}`}
                                                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                Location
                                            </label>
                                            <input
                                                id={`event-location-${event.id}`}
                                                name="eventLocation"
                                                type="text"
                                                defaultValue={
                                                    event.location ?? ''
                                                }
                                                required
                                                className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                htmlFor={`event-description-${event.id}`}
                                                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                Description
                                            </label>
                                            <textarea
                                                id={`event-description-${event.id}`}
                                                name="eventDescription"
                                                rows={3}
                                                defaultValue={
                                                    event.description ?? ''
                                                }
                                                required
                                                className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                                            ></textarea>
                                        </div>
                                        <div className="flex justify-end">
                                            <Button
                                                type="submit"
                                                variant="outline"
                                            >
                                                Save changes
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            <div className="mt-3 flex flex-row justify-between gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditOpen(true)}
                                    className=""
                                >
                                    Edit event
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => setConfirmOpen(true)}
                                >
                                    Delete event
                                </Button>
                            </div>
                            <Dialog
                                open={confirmOpen}
                                onOpenChange={setConfirmOpen}
                            >
                                <DialogContent className="sm:max-w-[400px]">
                                    <DialogHeader>
                                        <DialogTitle>
                                            Confirm Delete
                                        </DialogTitle>
                                        <DialogDescription>
                                            Delete this event? This cannot be
                                            undone.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form
                                        action={deleteEventAction}
                                        method="post"
                                    >
                                        <input
                                            type="hidden"
                                            name="eventId"
                                            value={event.id}
                                        />
                                        <div className="flex justify-end gap-2 pt-4">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setConfirmOpen(false)
                                                }
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="destructive"
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
