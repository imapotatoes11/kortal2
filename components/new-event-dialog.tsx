'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from './ui/dialog';
import EventForm from './create-event-form';
import { PlusIcon } from 'lucide-react';

export default function NewEventDialog() {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {/*<Button variant="default">New Event</Button>*/}
                <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                    <PlusIcon size={14} />
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Event</DialogTitle>
                    <DialogDescription className="flex flex-col gap-2 justify-start align-left text-lg-text-black dark:text-white">
                        <p className="text-sm">
                            Fill out the form below to create a new event.
                        </p>
                        <EventForm onSuccess={() => setOpen(false)} />
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}
