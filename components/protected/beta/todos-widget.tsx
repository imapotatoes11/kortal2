'use client';

import { useEffect, useMemo, useState } from 'react';
import NumberFlow from '@number-flow/react';
import type { Todo } from '@/lib/todo';
import { getTodos, addTodo, updateTodo, deleteTodo } from '@/lib/todo';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { PlusIcon, EllipsisIcon } from 'lucide-react';
import AddTodoForm from '@/components/protected/todo/AddTodoForm';
import EditTodoForm from '@/components/protected/todo/EditTodoForm';
import {
    normalizeTodoForEditing,
    clampPriority,
    formatPriorityText,
    priorityClassName,
    formatShortDue,
} from '@/components/protected/todo/utils';
import type { TodoDraft, TodoEditDraft } from '@/components/protected/todo/utils';
import { useToast } from './toast-context';

const PRIORITY_COLOR: Record<number, string> = {
    3: 'border-l-red-500 bg-red-50 dark:bg-red-950/20',
    2: 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20',
    1: 'border-l-gray-300 dark:border-l-gray-600',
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
    const { toast } = useToast();
    const [todos, setTodos] = useState<Todo[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [addOpen, setAddOpen] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);
    const [editing, setEditing] = useState<TodoEditDraft | null>(null);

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

    const completed = useMemo(
        () => (todos || []).filter((t) => t.completed),
        [todos]
    );

    async function handleToggle(todo: Todo, nextCompleted: boolean) {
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
            if (ok)
                toast(
                    nextCompleted
                        ? 'Todo completed'
                        : 'Todo marked incomplete',
                    'success'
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
            if (!ok) {
                toast('Failed to create todo', 'error');
                return false;
            }
            toast('Todo created', 'success');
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
            const ok = await deleteTodo(id);
            if (ok) toast('Todo deleted', 'success');
            else toast('Failed to delete todo', 'error');
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    function startEdit(todo: Todo) {
        setEditing(normalizeTodoForEditing(todo));
        if (!manageOpen) setManageOpen(true);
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
            if (ok) toast('Todo updated', 'success');
            else toast('Failed to update todo', 'error');
            setEditing(null);
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleDeleteCompleted() {
        if (!completed.length) return;
        setBusy(true);
        try {
            for (const todo of completed) {
                await deleteTodo(todo.id);
            }
            toast(`Deleted ${completed.length} completed`, 'success');
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleUncompleteAll() {
        if (!completed.length) return;
        setBusy(true);
        try {
            for (const todo of completed) {
                const t = normalizeTodoForEditing(todo);
                await updateTodo(
                    t.id,
                    t.title,
                    t.description,
                    t.due,
                    t.priority,
                    false
                );
            }
            toast('Uncompleted all', 'success');
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        Todos
                    </span>
                    {!loading && incomplete.length > 0 && (
                        <span className="text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
                            <NumberFlow value={incomplete.length} />
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-0.5">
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
                            <AddTodoForm
                                onCreate={handleCreate}
                                busy={busy}
                            />
                        </DialogContent>
                    </Dialog>

                    <Dialog
                        open={manageOpen}
                        onOpenChange={(open) => {
                            setManageOpen(open);
                            if (!open) setEditing(null);
                        }}
                    >
                        <DialogTrigger asChild>
                            <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                                <EllipsisIcon size={14} />
                            </button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
                            <DialogHeader>
                                <DialogTitle>Manage Todos</DialogTitle>
                                <DialogDescription>
                                    Edit, delete, or manage completed items.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex-1 overflow-hidden space-y-4">
                                {editing && (
                                    <div>
                                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                                            Editing
                                        </p>
                                        <EditTodoForm
                                            draft={editing}
                                            setDraft={setEditing}
                                            onSave={saveEdit}
                                            onCancel={() => setEditing(null)}
                                            busy={busy}
                                        />
                                    </div>
                                )}

                                <div className="overflow-y-auto space-y-2 max-h-[50vh] pr-1">
                                    {(todos || []).length === 0 ? (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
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
                                                    <div className="flex items-start gap-3">
                                                        <Checkbox
                                                            checked={Boolean(
                                                                todo.completed
                                                            )}
                                                            onCheckedChange={(
                                                                v
                                                            ) =>
                                                                handleToggle(
                                                                    todo,
                                                                    Boolean(v)
                                                                )
                                                            }
                                                            className="mt-1"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <p
                                                                    className={[
                                                                        'font-medium text-sm',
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
                                                                    {pr}
                                                                </span>
                                                            </div>
                                                            {todo.description && (
                                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                                                                    {
                                                                        todo.description
                                                                    }
                                                                </p>
                                                            )}
                                                            {todo.due && (
                                                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                                                    Due{' '}
                                                                    {formatShortDue(
                                                                        new Date(
                                                                            todo.due
                                                                        )
                                                                    )}
                                                                </p>
                                                            )}
                                                            <div className="mt-2 flex items-center gap-2">
                                                                <Button
                                                                    variant="secondary"
                                                                    size="sm"
                                                                    className="h-7 text-xs"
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
                                                                    className="h-7 text-xs"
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
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            <DialogFooter className="flex-row gap-2 sm:justify-between">
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleUncompleteAll}
                                        disabled={
                                            busy || completed.length === 0
                                        }
                                    >
                                        Uncomplete all
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={handleDeleteCompleted}
                                        disabled={
                                            busy || completed.length === 0
                                        }
                                    >
                                        Delete completed ({completed.length})
                                    </Button>
                                </div>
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
                            className="animate-pulse h-8 rounded bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : incomplete.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg my-2">
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
                        {completed.length > 0
                            ? `All caught up. ${completed.length} completed.`
                            : 'No todos yet.'}
                    </p>
                    <Button variant="outline" size="sm" onClick={() => setAddOpen(true)}>
                        Create Todo
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-1 max-h-[320px] overflow-y-auto">
                    {incomplete.map((todo) => {
                        const pr = Math.min(
                            Math.max(Number(todo.priority ?? 2), 1),
                            3
                        );
                        return (
                            <div
                                key={todo.id}
                                className={['group flex items-start gap-2 rounded px-3 py-2 transition-colors duration-150 border-l-4', PRIORITY_COLOR[pr] || PRIORITY_COLOR[2], 'hover:bg-gray-100 dark:hover:bg-gray-800'].join(' ')}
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
                                        
                                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                            {todo.title}
                                        </span>
                                    </div>
                                    {todo.due && (
                                        <span
                                            className={[
                                                'text-[11px] font-mono tabular-nums ml-3',
                                                formatDue(
                                                    new Date(todo.due)
                                                ) === 'Overdue'
                                                    ? 'text-red-500'
                                                    : formatDue(
                                                            new Date(todo.due)
                                                        ) === 'Today'
                                                      ? 'text-blue-500'
                                                      : 'text-gray-400 dark:text-gray-500',
                                            ].join(' ')}
                                        >
                                            {formatDue(new Date(todo.due))}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => startEdit(todo)}
                                    className="opacity-0 group-hover:opacity-100 text-[11px] text-gray-400 hover:text-blue-500 transition-all duration-150 shrink-0 px-1"
                                >
                                    edit
                                </button>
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

            {!loading && completed.length > 0 && incomplete.length > 0 && (
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                    {completed.length} completed
                </p>
            )}
        </div>
    );
}
