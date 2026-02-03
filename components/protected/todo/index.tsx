'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Todo } from '@/lib/todo';
import { getTodos, addTodo, updateTodo, deleteTodo } from '@/lib/todo';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { EllipsisIcon, PlusCircleIcon } from 'lucide-react';
import AddTodoForm from '@/components/protected/todo/AddTodoForm';
import EditTodoForm from '@/components/protected/todo/EditTodoForm';
import TodoRow from '@/components/protected/todo/TodoRow';
import {
    clampPriority,
    formatPriorityText,
    formatShortDue,
    normalizeTodoForEditing,
    priorityClassName,
} from '@/components/protected/todo/utils';
import type {
    TodoDraft,
    TodoEditDraft,
} from '@/components/protected/todo/utils';

export function TodoCard() {
    const [todos, setTodos] = useState<Todo[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [manageOpen, setManageOpen] = useState(false);
    const [newOpen, setNewOpen] = useState(false);

    const [editing, setEditing] = useState<TodoEditDraft | null>(null);

    async function refresh() {
        setLoading(true);
        setManageOpen(false);
        setNewOpen(false);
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

    const incompleteTodos = useMemo(() => {
        return (todos || []).filter((t) => !t.completed);
    }, [todos]);

    const completedTodos = useMemo(() => {
        return (todos || []).filter((t) => t.completed);
    }, [todos]);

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
            setNewOpen(false);
            return true;
        } finally {
            setBusy(false);
        }
    }

    async function handleToggleCompleted(todo: Todo, nextCompleted: boolean) {
        setBusy(true);
        try {
            const t = normalizeTodoForEditing(todo);
            const ok = await updateTodo(
                t.id,
                t.title,
                t.description,
                t.due,
                t.priority,
                nextCompleted
            );
            if (!ok) return;
            await refresh();
            setManageOpen(false);
        } catch (e) {
            console.error('Error toggling todo completed:', e);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(id: number) {
        setBusy(true);
        try {
            const ok = await deleteTodo(id);
            if (!ok) return;
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleUncompleteAllCompleted() {
        if (!completedTodos.length) return;
        setBusy(true);
        try {
            for (const todo of completedTodos) {
                const t = normalizeTodoForEditing(todo);
                const ok = await updateTodo(
                    t.id,
                    t.title,
                    t.description,
                    t.due,
                    t.priority,
                    false
                );
                if (!ok) return;
            }
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleDeleteCompleted() {
        if (!completedTodos.length) return;
        setBusy(true);
        try {
            for (const todo of completedTodos) {
                const ok = await deleteTodo(todo.id);
                if (!ok) return;
            }
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    function startEdit(todo: Todo) {
        const t = normalizeTodoForEditing(todo);
        setEditing({
            id: t.id,
            title: t.title,
            description: t.description,
            due: t.due,
            priority: t.priority,
            completed: t.completed,
        });
        setManageOpen(true);
    }

    async function saveEdit() {
        if (!editing) return;
        setBusy(true);
        try {
            const ok = await updateTodo(
                editing.id,
                editing.title.trim(),
                editing.description.trim(),
                editing.due,
                editing.priority,
                editing.completed
            );
            if (!ok) return;
            setEditing(null);
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col gap-4 p-6 max-w-[95vw] sm:min-w-96 rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Todos
                    </h2>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading...
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 p-6 max-w-[95vw] sm:min-w-96 rounded-lg bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Todos
                </h2>

                <div className="flex items-center -mr-2">
                    <Dialog open={newOpen} onOpenChange={setNewOpen}>
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9"
                            >
                                <PlusCircleIcon size={20} />
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create a New Todo</DialogTitle>
                                <DialogDescription>
                                    Fill out the details for your new todo item.
                                </DialogDescription>
                            </DialogHeader>

                            <AddTodoForm onCreate={handleCreate} busy={busy} />
                        </DialogContent>
                    </Dialog>

                    <Dialog open={manageOpen} onOpenChange={setManageOpen}>
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9"
                            >
                                <EllipsisIcon size={20} />
                            </Button>
                        </DialogTrigger>

                        <DialogContent
                            className={[
                                'w-[95vw] max-w-3xl overflow-hidden',
                                editing ? 'max-h-[95vh]' : 'max-h-[85vh]',
                            ].join(' ')}
                        >
                            <DialogHeader>
                                <DialogTitle>Manage Todos</DialogTitle>
                                <DialogDescription>
                                    Add, edit, delete, or uncomplete completed
                                    items.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                {editing ? (
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="text-sm font-semibold">
                                                Editing
                                            </h3>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setEditing(null)}
                                                disabled={busy}
                                            >
                                                Done
                                            </Button>
                                        </div>

                                        <EditTodoForm
                                            draft={editing}
                                            setDraft={setEditing}
                                            onSave={saveEdit}
                                            onCancel={() => setEditing(null)}
                                            busy={busy}
                                        />
                                    </div>
                                ) : (
                                    <div />
                                )}

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-sm font-semibold">
                                            All Todos
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={
                                                    handleUncompleteAllCompleted
                                                }
                                                disabled={
                                                    busy ||
                                                    completedTodos.length === 0
                                                }
                                                title="Unmark completed todos"
                                            >
                                                Uncomplete completed
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={handleDeleteCompleted}
                                                disabled={
                                                    busy ||
                                                    completedTodos.length === 0
                                                }
                                                title="Delete completed todos"
                                            >
                                                Delete completed
                                            </Button>
                                        </div>
                                    </div>

                                    <div
                                        className={[
                                            'overflow-y-auto overflow-x-hidden pr-1 space-y-2',
                                            editing
                                                ? 'max-h-[28vh]'
                                                : 'max-h-[55vh]',
                                        ].join(' ')}
                                    >
                                        {(todos || []).length === 0 ? (
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                No todos yet.
                                            </p>
                                        ) : (
                                            (todos || []).map((todo) => {
                                                const pr = clampPriority(
                                                    Number(todo.priority ?? 2)
                                                );
                                                return (
                                                    <div
                                                        key={todo.id}
                                                        className="rounded-lg border border-gray-200 dark:border-gray-800 p-3"
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                                                <Checkbox
                                                                    checked={Boolean(
                                                                        todo.completed
                                                                    )}
                                                                    onCheckedChange={(
                                                                        v
                                                                    ) =>
                                                                        handleToggleCompleted(
                                                                            todo,
                                                                            Boolean(
                                                                                v
                                                                            )
                                                                        )
                                                                    }
                                                                    className="mt-1"
                                                                />

                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex items-start justify-between gap-3">
                                                                        <div className="min-w-0">
                                                                            <div className="flex items-center gap-2">
                                                                                <p
                                                                                    className={[
                                                                                        'font-medium',
                                                                                        todo.completed
                                                                                            ? 'line-through opacity-70'
                                                                                            : '',
                                                                                    ].join(
                                                                                        ' '
                                                                                    )}
                                                                                >
                                                                                    {
                                                                                        todo.title
                                                                                    }
                                                                                </p>
                                                                                <span
                                                                                    className={[
                                                                                        'text-xs font-medium',
                                                                                        priorityClassName(
                                                                                            pr
                                                                                        ),
                                                                                    ].join(
                                                                                        ' '
                                                                                    )}
                                                                                    title={`Priority ${pr} (${formatPriorityText(pr)})`}
                                                                                >
                                                                                    {
                                                                                        pr
                                                                                    }
                                                                                </span>
                                                                            </div>

                                                                            {todo.description && (
                                                                                <p
                                                                                    className={[
                                                                                        'text-sm text-gray-500 dark:text-gray-400 mt-1',
                                                                                        todo.completed
                                                                                            ? 'line-through opacity-70'
                                                                                            : '',
                                                                                    ].join(
                                                                                        ' '
                                                                                    )}
                                                                                >
                                                                                    {
                                                                                        todo.description
                                                                                    }
                                                                                </p>
                                                                            )}

                                                                            {todo.due && (
                                                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                                    Due{' '}
                                                                                    {formatShortDue(
                                                                                        new Date(
                                                                                            todo.due
                                                                                        )
                                                                                    )}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    <div className="mt-2 flex items-center gap-2">
                                                                        <Button
                                                                            variant="secondary"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                startEdit(
                                                                                    todo
                                                                                )
                                                                            }
                                                                            disabled={
                                                                                busy
                                                                            }
                                                                        >
                                                                            Edit
                                                                        </Button>
                                                                        <Button
                                                                            variant="destructive"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                handleDelete(
                                                                                    todo.id
                                                                                )
                                                                            }
                                                                            disabled={
                                                                                busy
                                                                            }
                                                                        >
                                                                            Delete
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    variant="secondary"
                                    onClick={refresh}
                                    disabled={busy}
                                >
                                    Refresh
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {(todos || []).length === 0 ? (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    No todos yet. Click{' '}
                    <span className="font-medium">Manage</span> to add one.
                </div>
            ) : incompleteTodos.length === 0 ? (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    All caught up. Completed todos are available in{' '}
                    <span className="font-medium">Manage</span>.
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {incompleteTodos.map((todo) => (
                        <TodoRow
                            key={todo.id}
                            todo={todo}
                            onToggleCompleted={handleToggleCompleted}
                            onStartEdit={startEdit}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
