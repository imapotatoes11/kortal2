'use client';

import { useEffect, useMemo, useState } from 'react';
import NumberFlow from '@number-flow/react';
import type { ScheduleException } from '@/lib/schedule-exceptions';
import {
    getScheduleExceptions,
    addScheduleException,
    updateScheduleException,
    deleteScheduleException,
} from '@/lib/schedule-exceptions';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { PlusIcon, EllipsisIcon } from 'lucide-react';
import ExceptionForm, {
    EMPTY_DRAFT,
    dateInputToMmDdYy,
    mmDdYyToDateInput,
    DEFAULT_PERIODS,
    type ExceptionDraft,
} from '@/components/protected/schedule-exceptions/ExceptionForm';
import { useToast } from './toast-context';

function formatDisplayDate(mmddyy: string): string {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return mmddyy;
    const [mm, dd, yy] = parts.map(Number);
    const date = new Date(2000 + yy, mm - 1, dd);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

function daysUntil(mmddyy: string): number {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return Infinity;
    const [mm, dd, yy] = parts.map(Number);
    const excDate = new Date(2000 + yy, mm - 1, dd);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil(
        (excDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
}

function exceptionToDraft(exc: ScheduleException): ExceptionDraft {
    return {
        date_input: mmDdYyToDateInput(exc.date_mmddyy),
        p1: exc.p1 || DEFAULT_PERIODS.p1,
        p2: exc.p2 || DEFAULT_PERIODS.p2,
        p3: exc.p3 || DEFAULT_PERIODS.p3,
        p4: exc.p4 || DEFAULT_PERIODS.p4,
        empty: exc.empty,
        reason: exc.reason,
    };
}

export default function ExceptionsWidget() {
    const { toast } = useToast();
    const [exceptions, setExceptions] = useState<ScheduleException[] | null>(
        null
    );
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [addOpen, setAddOpen] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);
    const [addDraft, setAddDraft] = useState<ExceptionDraft>({
        ...EMPTY_DRAFT,
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editDraft, setEditDraft] = useState<ExceptionDraft>({
        ...EMPTY_DRAFT,
    });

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

    const upcoming = useMemo(() => {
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
        const dateMmDdYy = dateInputToMmDdYy(addDraft.date_input);
        if (!dateMmDdYy || !addDraft.reason.trim()) return;
        setBusy(true);
        try {
            const ok = await addScheduleException(
                dateMmDdYy,
                addDraft.p1,
                addDraft.p2,
                addDraft.p3,
                addDraft.p4,
                addDraft.empty,
                addDraft.reason.trim()
            );
            if (ok) {
                toast('Exception created', 'success');
                setAddDraft({ ...EMPTY_DRAFT });
                setAddOpen(false);
                await refresh();
            } else {
                toast('Failed to create exception', 'error');
            }
        } finally {
            setBusy(false);
        }
    }

    function startEdit(exc: ScheduleException) {
        setEditingId(exc.id);
        setEditDraft(exceptionToDraft(exc));
        if (!manageOpen) setManageOpen(true);
    }

    async function saveEdit() {
        if (editingId === null) return;
        const dateMmDdYy = dateInputToMmDdYy(editDraft.date_input);
        if (!dateMmDdYy || !editDraft.reason.trim()) return;
        setBusy(true);
        try {
            const ok = await updateScheduleException(
                editingId,
                dateMmDdYy,
                editDraft.p1,
                editDraft.p2,
                editDraft.p3,
                editDraft.p4,
                editDraft.empty,
                editDraft.reason.trim()
            );
            if (ok) {
                toast('Exception updated', 'success');
                setEditingId(null);
                await refresh();
            } else {
                toast('Failed to update exception', 'error');
            }
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(id: number) {
        setBusy(true);
        try {
            const ok = await deleteScheduleException(id);
            if (ok) toast('Exception deleted', 'success');
            else toast('Failed to delete exception', 'error');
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
                        Schedule Exceptions
                    </span>
                    {!loading && upcoming.length > 0 && (
                        <span className="text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
                            <NumberFlow value={upcoming.length} />
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-0.5">
                    <Dialog
                        open={addOpen}
                        onOpenChange={(open) => {
                            setAddOpen(open);
                            if (!open) setAddDraft({ ...EMPTY_DRAFT });
                        }}
                    >
                        <DialogTrigger asChild>
                            <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                                <PlusIcon size={14} />
                            </button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-lg">
                            <DialogHeader>
                                <DialogTitle>New Exception</DialogTitle>
                                <DialogDescription>
                                    Add a schedule exception (day off or
                                    modified schedule).
                                </DialogDescription>
                            </DialogHeader>
                            <ExceptionForm
                                draft={addDraft}
                                setDraft={setAddDraft}
                                onSubmit={handleCreate}
                                busy={busy}
                                submitLabel="Create"
                            />
                        </DialogContent>
                    </Dialog>

                    <Dialog
                        open={manageOpen}
                        onOpenChange={(open) => {
                            setManageOpen(open);
                            if (!open) setEditingId(null);
                        }}
                    >
                        <DialogTrigger asChild>
                            <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150">
                                <EllipsisIcon size={14} />
                            </button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
                            <DialogHeader>
                                <DialogTitle>Manage Exceptions</DialogTitle>
                                <DialogDescription>
                                    Edit or delete schedule exceptions.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex-1 overflow-hidden space-y-4">
                                {editingId !== null && (
                                    <div>
                                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                                            Editing
                                        </p>
                                        <ExceptionForm
                                            draft={editDraft}
                                            setDraft={setEditDraft}
                                            onSubmit={saveEdit}
                                            onCancel={() =>
                                                setEditingId(null)
                                            }
                                            busy={busy}
                                            submitLabel="Save"
                                        />
                                    </div>
                                )}

                                <div className="overflow-y-auto space-y-2 max-h-[50vh] pr-1">
                                    {(exceptions || []).length === 0 ? (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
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
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-medium">
                                                                {formatDisplayDate(
                                                                    exc.date_mmddyy
                                                                )}
                                                            </span>
                                                            <span
                                                                className={[
                                                                    'text-[10px] px-1.5 py-0.5 rounded font-medium',
                                                                    exc.empty
                                                                        ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                                                        : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300',
                                                                ].join(' ')}
                                                            >
                                                                {exc.empty
                                                                    ? 'Day off'
                                                                    : 'Modified'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                            {exc.reason}
                                                        </p>
                                                        {!exc.empty && (
                                                            <p className="text-[11px] font-mono text-gray-400 dark:text-gray-500 mt-0.5">
                                                                P1: {exc.p1} ·
                                                                P2: {exc.p2} ·
                                                                P3: {exc.p3} ·
                                                                P4: {exc.p4}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            className="h-7 text-xs"
                                                            onClick={() =>
                                                                startEdit(exc)
                                                            }
                                                            disabled={busy}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            className="h-7 text-xs"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    exc.id
                                                                )
                                                            }
                                                            disabled={busy}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse h-8 rounded bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : upcoming.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg mt-2">
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
                        No upcoming exceptions
                    </p>
                    <Button variant="outline" size="sm" onClick={() => setAddOpen(true)}>
                        Create Exception
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-1 max-h-[240px] overflow-y-auto">
                    {upcoming.map((exc) => {
                        const days = daysUntil(exc.date_mmddyy);
                        return (
                            <div
                                key={exc.id}
                                className="flex items-center gap-3 rounded px-2 py-1.5"
                            >
                                <span className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-gray-500 w-20 shrink-0">
                                    {formatDisplayDate(exc.date_mmddyy)}
                                </span>
                                <span className="text-sm text-gray-900 dark:text-gray-100 truncate flex-1">
                                    {exc.reason}
                                </span>
                                <span
                                    className={[
                                        'text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0',
                                        exc.empty
                                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                            : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300',
                                    ].join(' ')}
                                >
                                    {exc.empty ? 'Day off' : 'Modified'}
                                </span>
                                {days <= 3 && days >= 0 && (
                                    <span className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-gray-500 shrink-0">
                                        {days === 0
                                            ? 'today'
                                            : days === 1
                                              ? 'tmrw'
                                              : <><NumberFlow value={days} />d</>}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
