'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from './ui/dialog';
import EventForm from './create-event-form';

export default function NewEventDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Event</DialogTitle>
                    <DialogDescription className="flex flex-col gap-2 justify-start align-left text-lg-text-black dark:text-white">
                        <p className="text-sm">
                            Fill out the form below to create a new event.
                        </p>
                        <EventForm onSuccess={() => onOpenChange(false)} />
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}
