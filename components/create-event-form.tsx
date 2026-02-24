'use client';

import { useState, useTransition } from 'react';
import { Button } from './ui/button';
import { createEventAction } from '@/app/actions';

interface EventFormProps {
    onSuccess?: () => void;
}

export default function EventForm({ onSuccess }: EventFormProps) {
    const [allDay, setAllDay] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const [isPending, startTransition] = useTransition();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        setResult(null);
        startTransition(async () => {
            const res = await createEventAction(formData);
            setResult(res);
            if (res.success && onSuccess) {
                onSuccess();
            }
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
                <div>
                    <label
                        htmlFor="event-name"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Name
                    </label>
                    <input
                        id="event-name"
                        name="eventName"
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                    />
                </div>
                <div>
                    <label
                        htmlFor="event-type"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Type
                    </label>
                    <input
                        id="event-type"
                        name="eventType"
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                    />
                </div>
                <div>
                    <label
                        htmlFor="event-date"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Date
                    </label>
                    <input
                        id="event-date"
                        name="eventDate"
                        type="date"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                    />
                </div>
                {!allDay && (
                    <div>
                        <label
                            htmlFor="event-time"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Time
                        </label>
                        <input
                            id="event-time"
                            name="eventTime"
                            type="time"
                            required
                            className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                        />
                    </div>
                )}
                <div>
                    <label className="inline-flex items-center">
                        <input
                            type="checkbox"
                            name="eventAllDay"
                            className="mr-2"
                            onChange={(e) => setAllDay(e.target.checked)}
                        />
                        All Day
                    </label>
                </div>
                <div>
                    <label
                        htmlFor="event-location"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Location
                    </label>
                    <input
                        id="event-location"
                        name="eventLocation"
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                    />
                </div>
                <div>
                    <label
                        htmlFor="event-description"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Description
                    </label>
                    <textarea
                        id="event-description"
                        name="eventDescription"
                        rows={4}
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                    ></textarea>
                </div>
                {result && (
                    <p
                        className={[
                            'text-sm px-3 py-2 rounded-md border',
                            result.success
                                ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-800 dark:text-green-300'
                                : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-800 dark:text-red-300',
                        ].join(' ')}
                    >
                        {result.message}
                    </p>
                )}
                <div className="flex justify-end">
                    <Button type="submit" variant="outline" disabled={isPending}>
                        {isPending ? 'Creating...' : 'Create Event'}
                    </Button>
                </div>
            </div>
        </form>
    );
}
