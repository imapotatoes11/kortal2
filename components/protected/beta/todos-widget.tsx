'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Todo } from '@/lib/todo';
import { getTodos, addTodo, updateTodo, deleteTodo } from '@/lib/todo';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { PlusIcon } from 'lucide-react';
import AddTodoForm from '@/components/protected/todo/AddTodoForm';
import { normalizeTodoForEditing } from '@/components/protected/todo/utils';
import type { TodoDraft } from '@/components/protected/todo/utils';

const PRIORITY_DOT: Record<number, string> = {
    3: 'bg-red-500',
    2: 'bg-yellow-500',
    1: 'bg-gray-300 dark:bg-gray-600',
};

function formatDue(date: Date): string {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function TodosWidget() {
    const [todos, setTodos] = useState<Todo[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [addOpen, setAddOpen] = useState(false);

    async function refresh() {
        setLoading(true);
        try {
            const data = await getTodos();
            setTodos(data || []);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refresh();
    }, []);

    const incomplete = useMemo(
        () => (todos || []).filter((t) => !t.completed),
        [todos]
    );

    const completedCount = useMemo(
        () => (todos || []).filter((t) => t.completed).length,
        [todos]
    );

    async function handleToggle(todo: Todo, nextCompleted: boolean) {
        setBusy(true);
        try {
            const t = normalizeTodoForEditing(todo);
            await updateTodo(
                t.id,
                t.title,
                t.description,
                t.due,
                t.priority,
                nextCompleted
            );
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleCreate(draft: TodoDraft) {
        setBusy(true);
        try {
            const ok = await addTodo(
                draft.title,
                draft.description,
                draft.due,
                draft.priority
            );
            if (!ok) return false;
            await refresh();
            setAddOpen(false);
            return true;
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(id: number) {
        setBusy(true);
        try {
            await deleteTodo(id);
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                        Todos
                    </span>
                    {!loading && incomplete.length > 0 && (
                        <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500">
                            {incomplete.length}
                        </span>
                    )}
                </div>
                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                    <DialogTrigger asChild>
                        <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                            <PlusIcon size={14} />
                        </button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>New Todo</DialogTitle>
                            <DialogDescription>
                                Add a new todo item.
                            </DialogDescription>
                        </DialogHeader>
                        <AddTodoForm onCreate={handleCreate} busy={busy} />
                    </DialogContent>
                </Dialog>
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
            ) : incomplete.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                    {completedCount > 0
                        ? `All caught up. ${completedCount} completed.`
                        : 'No todos yet.'}
                </p>
            ) : (
                <div className="flex flex-col gap-1 max-h-[320px] overflow-y-auto">
                    {incomplete.map((todo) => {
                        const pr = Math.min(Math.max(Number(todo.priority ?? 2), 1), 3);
                        return (
                            <div
                                key={todo.id}
                                className="group flex items-start gap-2 rounded px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors duration-150"
                            >
                                <Checkbox
                                    checked={false}
                                    onCheckedChange={() =>
                                        handleToggle(todo, true)
                                    }
                                    disabled={busy}
                                    className="mt-0.5 shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className={[
                                                'h-1.5 w-1.5 rounded-full shrink-0',
                                                PRIORITY_DOT[pr] || PRIORITY_DOT[2],
                                            ].join(' ')}
                                        />
                                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                            {todo.title}
                                        </span>
                                    </div>
                                    {todo.due && (
                                        <span
                                            className={[
                                                'text-[11px] font-mono tabular-nums ml-3',
                                                formatDue(new Date(todo.due)) ===
                                                    'Overdue'
                                                    ? 'text-red-500'
                                                    : formatDue(new Date(todo.due)) ===
                                                        'Today'
                                                      ? 'text-blue-500'
                                                      : 'text-gray-400 dark:text-gray-500',
                                            ].join(' ')}
                                        >
                                            {formatDue(new Date(todo.due))}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleDelete(todo.id)}
                                    disabled={busy}
                                    className="opacity-0 group-hover:opacity-100 text-[11px] text-gray-400 hover:text-red-500 transition-all duration-150 shrink-0 px-1"
                                >
                                    del
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && completedCount > 0 && incomplete.length > 0 && (
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                    {completedCount} completed
                </p>
            )}
        </div>
    );
}
