'use client';

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from './ui/dialog';
import ExceptionForm, {
    EMPTY_DRAFT,
    dateInputToMmDdYy,
    type ExceptionDraft,
} from './protected/schedule-exceptions/ExceptionForm';
import { addScheduleException } from '@/lib/schedule-exceptions';
import { useToast } from './protected/v2/toast-context';

export default function NewScheduleExceptionDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { toast } = useToast();
    const [busy, setBusy] = useState(false);
    const [draft, setDraft] = useState<ExceptionDraft>({ ...EMPTY_DRAFT });

    async function handleCreate() {
        const dateMmDdYy = dateInputToMmDdYy(draft.date_input);
        if (!dateMmDdYy || !draft.reason.trim()) return;
        setBusy(true);
        try {
            const ok = await addScheduleException(
                dateMmDdYy,
                draft.p1,
                draft.p2,
                draft.p3,
                draft.p4,
                draft.empty,
                draft.reason.trim()
            );
            if (ok) {
                toast('Exception created', 'success');
                setDraft({ ...EMPTY_DRAFT });
                onOpenChange(false);
            } else {
                toast('Failed to create exception', 'error');
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                onOpenChange(open);
                if (!open) setDraft({ ...EMPTY_DRAFT });
            }}
        >
            <DialogContent className="w-[95vw] max-w-lg">
                <DialogHeader>
                    <DialogTitle>New Schedule Exception</DialogTitle>
                    <DialogDescription>
                        Add a schedule exception (day off or modified schedule).
                    </DialogDescription>
                </DialogHeader>
                <ExceptionForm
                    draft={draft}
                    setDraft={setDraft}
                    onSubmit={handleCreate}
                    busy={busy}
                    submitLabel="Create"
                />
            </DialogContent>
        </Dialog>
    );
}
