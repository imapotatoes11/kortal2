'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { createEventAction } from '@/app/actions';

export default function EventForm() {
    const [allDay, setAllDay] = useState(false);

    return (
        <form action={createEventAction} method="post">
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
                <div className="flex justify-end">
                    <Button type="submit" variant="outline">
                        Create Event
                    </Button>
                </div>
            </div>
        </form>
    );
}
