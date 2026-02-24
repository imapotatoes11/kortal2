'use client';

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from './ui/dialog';
import AddTodoForm from './protected/todo/AddTodoForm';
import { addTodo } from '@/lib/todo';
import { useToast } from './protected/v2/toast-context';
import type { TodoDraft } from './protected/todo/utils';

export default function NewTodoDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { toast } = useToast();
    const [busy, setBusy] = useState(false);

    async function handleCreate(draft: TodoDraft) {
        setBusy(true);
        try {
            const ok = await addTodo(
                draft.title,
                draft.description,
                draft.due,
                draft.priority
            );
            if (!ok) {
                toast('Failed to create todo', 'error');
                return false;
            }
            toast('Todo created', 'success');
            onOpenChange(false);
            return true;
        } finally {
            setBusy(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New Todo</DialogTitle>
                    <DialogDescription>Add a new todo item.</DialogDescription>
                </DialogHeader>
                <AddTodoForm onCreate={handleCreate} busy={busy} />
            </DialogContent>
        </Dialog>
    );
}
