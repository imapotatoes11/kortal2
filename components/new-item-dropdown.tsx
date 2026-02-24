'use client';

import { useState } from 'react';
import { PlusIcon, Calendar, CheckSquare, Clock } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from './ui/dropdown-menu';
import NewEventDialog from './new-event-dialog';
import NewTodoDialog from './new-todo-dialog';
import NewScheduleExceptionDialog from './new-schedule-exception-dialog';

export default function NewItemDropdown() {
    const [eventOpen, setEventOpen] = useState(false);
    const [todoOpen, setTodoOpen] = useState(false);
    const [exceptionOpen, setExceptionOpen] = useState(false);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                        <PlusIcon size={14} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem
                        onSelect={() => setEventOpen(true)}
                        className="cursor-pointer"
                    >
                        <Calendar className="mr-2 h-4 w-4" />
                        <span>New Event</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => setTodoOpen(true)}
                        className="cursor-pointer"
                    >
                        <CheckSquare className="mr-2 h-4 w-4" />
                        <span>New Todo</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => setExceptionOpen(true)}
                        className="cursor-pointer"
                    >
                        <Clock className="mr-2 h-4 w-4" />
                        <span>New Schedule Exception</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <NewEventDialog open={eventOpen} onOpenChange={setEventOpen} />
            <NewTodoDialog open={todoOpen} onOpenChange={setTodoOpen} />
            <NewScheduleExceptionDialog
                open={exceptionOpen}
                onOpenChange={setExceptionOpen}
            />
        </>
    );
}
