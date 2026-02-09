'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ScheduleException } from '@/lib/schedule-exceptions';
import {
    getScheduleExceptions,
    addScheduleException,
    updateScheduleException,
    deleteScheduleException,
} from '@/lib/schedule-exceptions';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EllipsisIcon, PlusCircleIcon } from 'lucide-react';
import ExceptionForm, {
    EMPTY_DRAFT,
    dateInputToMmDdYy,
    mmDdYyToDateInput,
} from './ExceptionForm';
import type { ExceptionDraft } from './ExceptionForm';

function formatDisplayDate(mmddyy: string): string {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return mmddyy;
    const [mm, dd, yy] = parts.map(Number);
    const date = new Date(2000 + yy, mm - 1, dd);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function exceptionToDraft(exc: ScheduleException): ExceptionDraft {
    return {
        date_input: mmDdYyToDateInput(exc.date_mmddyy),
        p1: exc.p1,
        p2: exc.p2,
        p3: exc.p3,
        p4: exc.p4,
        empty: exc.empty,
        reason: exc.reason,
    };
}

export function ScheduleExceptionsCard() {
    const [exceptions, setExceptions] = useState<ScheduleException[] | null>(
        null
    );
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [newOpen, setNewOpen] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);

    const [newDraft, setNewDraft] = useState<ExceptionDraft>({ ...EMPTY_DRAFT });
    const [editing, setEditing] = useState<{
        id: number;
        draft: ExceptionDraft;
    } | null>(null);

    async function refresh() {
        setLoading(true);
        try {
            const data = await getScheduleExceptions();
            setExceptions(data);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refresh();
    }, []);

    const upcomingExceptions = useMemo(() => {
        if (!exceptions) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return exceptions.filter((exc) => {
            const parts = exc.date_mmddyy.split('-');
            if (parts.length !== 3) return false;
            const [mm, dd, yy] = parts.map(Number);
            const excDate = new Date(2000 + yy, mm - 1, dd);
            return excDate >= today;
        });
    }, [exceptions]);

    async function handleCreate() {
        const dateMmddyy = dateInputToMmDdYy(newDraft.date_input);
        if (!dateMmddyy || !newDraft.reason.trim()) return;

        setBusy(true);
        try {
            const ok = await addScheduleException(
                dateMmddyy,
                newDraft.p1,
                newDraft.p2,
                newDraft.p3,
                newDraft.p4,
                newDraft.empty,
                newDraft.reason.trim()
            );
            if (!ok) return;
            setNewDraft({ ...EMPTY_DRAFT });
            setNewOpen(false);
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(id: number) {
        setBusy(true);
        try {
            const ok = await deleteScheduleException(id);
            if (!ok) return;
            await refresh();
        } finally {
            setBusy(false);
        }
    }

    function startEdit(exc: ScheduleException) {
        setEditing({ id: exc.id, draft: exceptionToDraft(exc) });
    }

    async function saveEdit() {
        if (!editing) return;
        const dateMmddyy = dateInputToMmDdYy(editing.draft.date_input);
        if (!dateMmddyy || !editing.draft.reason.trim()) return;

        setBusy(true);
        try {
            const ok = await updateScheduleException(
                editing.id,
                dateMmddyy,
                editing.draft.p1,
                editing.draft.p2,
                editing.draft.p3,
                editing.draft.p4,
                editing.draft.empty,
                editing.draft.reason.trim()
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
                        Schedule Exceptions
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
                    Schedule Exceptions
                </h2>

                <div className="flex items-center -mr-2">
                    {/* Add Dialog */}
                    <Dialog
                        open={newOpen}
                        onOpenChange={(open) => {
                            setNewOpen(open);
                            if (!open) setNewDraft({ ...EMPTY_DRAFT });
                        }}
                    >
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9"
                            >
                                <PlusCircleIcon size={20} />
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-lg">
                            <DialogHeader>
                                <DialogTitle>Add Schedule Exception</DialogTitle>
                                <DialogDescription>
                                    Create a new schedule exception for a
                                    specific date.
                                </DialogDescription>
                            </DialogHeader>
                            <ExceptionForm
                                draft={newDraft}
                                setDraft={setNewDraft}
                                onSubmit={handleCreate}
                                busy={busy}
                                submitLabel="Add"
                            />
                        </DialogContent>
                    </Dialog>

                    {/* Manage Dialog */}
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
                                <DialogTitle>
                                    Manage Schedule Exceptions
                                </DialogTitle>
                                <DialogDescription>
                                    Edit or delete schedule exceptions.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                {editing && (
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="text-sm font-semibold">
                                                Editing
                                            </h3>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    setEditing(null)
                                                }
                                                disabled={busy}
                                            >
                                                Done
                                            </Button>
                                        </div>
                                        <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
                                            <ExceptionForm
                                                draft={editing.draft}
                                                setDraft={(d) =>
                                                    setEditing({
                                                        ...editing,
                                                        draft: d,
                                                    })
                                                }
                                                onSubmit={saveEdit}
                                                onCancel={() =>
                                                    setEditing(null)
                                                }
                                                busy={busy}
                                                submitLabel="Save"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <h3 className="text-sm font-semibold">
                                        All Exceptions
                                    </h3>
                                    <div
                                        className={[
                                            'overflow-y-auto overflow-x-hidden pr-1 space-y-2',
                                            editing
                                                ? 'max-h-[24vh]'
                                                : 'max-h-[55vh]',
                                        ].join(' ')}
                                    >
                                        {(exceptions || []).length === 0 ? (
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                No exceptions yet.
                                            </p>
                                        ) : (
                                            (exceptions || []).map((exc) => (
                                                <div
                                                    key={exc.id}
                                                    className="rounded-lg border border-gray-200 dark:border-gray-800 p-3"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="font-mono text-sm text-gray-600 dark:text-gray-300">
                                                                    {
                                                                        exc.date_mmddyy
                                                                    }
                                                                </span>
                                                                <span
                                                                    className={[
                                                                        'text-xs px-1.5 py-0.5 rounded font-medium',
                                                                        exc.empty
                                                                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                                                                            : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300',
                                                                    ].join(
                                                                        ' '
                                                                    )}
                                                                >
                                                                    {exc.empty
                                                                        ? 'Day Off'
                                                                        : 'Modified'}
                                                                </span>
                                                            </div>
                                                            <p className="font-medium mt-1">
                                                                {exc.reason}
                                                            </p>
                                                            {!exc.empty && (
                                                                <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 font-mono space-y-0.5">
                                                                    <div>
                                                                        P1:{' '}
                                                                        {exc.p1}
                                                                    </div>
                                                                    <div>
                                                                        P2:{' '}
                                                                        {exc.p2}
                                                                    </div>
                                                                    <div>
                                                                        P3:{' '}
                                                                        {exc.p3}
                                                                    </div>
                                                                    <div>
                                                                        P4:{' '}
                                                                        {exc.p4}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div className="mt-2 flex items-center gap-2">
                                                                <Button
                                                                    variant="secondary"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        startEdit(
                                                                            exc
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
                                                                            exc.id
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
                                            ))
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

            {/* Compact list of upcoming exceptions */}
            {(exceptions || []).length === 0 ? (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    No schedule exceptions.
                </div>
            ) : upcomingExceptions.length === 0 ? (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    No upcoming exceptions. Past exceptions are available in{' '}
                    <span className="font-medium">Manage</span>.
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {upcomingExceptions.map((exc) => (
                        <div
                            key={exc.id}
                            className="flex items-center gap-3 rounded-md border border-gray-100 dark:border-gray-800 px-3 py-2"
                        >
                            <span className="font-mono text-xs text-gray-500 dark:text-gray-400 shrink-0">
                                {formatDisplayDate(exc.date_mmddyy)}
                            </span>
                            <span className="text-sm font-medium truncate flex-1">
                                {exc.reason}
                            </span>
                            <span
                                className={[
                                    'text-xs px-1.5 py-0.5 rounded shrink-0',
                                    exc.empty
                                        ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                                        : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300',
                                ].join(' ')}
                            >
                                {exc.empty ? 'Day Off' : 'Modified'}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
