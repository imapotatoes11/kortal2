'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Clock } from 'lucide-react';

export const SCHEDULE_TEMPLATES = {
    regular: {
        label: 'Regular',
        p1: '9:00 AM-10:20 AM',
        p2: '10:25 AM-11:40 AM',
        p3: '12:40 PM-1:55 PM',
        p4: '2:00 PM-3:15 PM',
    },
    lateStart: {
        label: 'Late Start',
        p1: '9:55 AM-10:55 AM',
        p2: '11:00 AM-12:00 PM',
        p3: '1:05 PM-2:10 PM',
        p4: '2:15 PM-3:15 PM',
    },
    assembly: {
        label: 'Assembly Schedule',
        p1: '9:00 AM-10:00 AM',
        p2: '10:05 AM-12:00 PM',
        p3: '1:05 PM-2:10 PM',
        p4: '2:15 PM-3:15 PM',
    },
    morningHalf: {
        label: 'Morning Half Day',
        p1: '9:00 AM-9:35 AM',
        p2: '9:40 AM-10:10 AM',
        p3: '10:15 AM-10:45 AM',
        p4: '10:50 AM-11:20 AM',
    },
} as const;

export const DEFAULT_PERIODS = {
    p1: SCHEDULE_TEMPLATES.regular.p1,
    p2: SCHEDULE_TEMPLATES.regular.p2,
    p3: SCHEDULE_TEMPLATES.regular.p3,
    p4: SCHEDULE_TEMPLATES.regular.p4,
};

export interface ExceptionDraft {
    date_input: string; // YYYY-MM-DD (HTML date input format)
    p1: string;
    p2: string;
    p3: string;
    p4: string;
    empty: boolean;
    reason: string;
}

export const EMPTY_DRAFT: ExceptionDraft = {
    date_input: '',
    p1: DEFAULT_PERIODS.p1,
    p2: DEFAULT_PERIODS.p2,
    p3: DEFAULT_PERIODS.p3,
    p4: DEFAULT_PERIODS.p4,
    empty: true,
    reason: '',
};

/** Convert YYYY-MM-DD to MM-DD-YY */
export function dateInputToMmDdYy(dateInput: string): string {
    const parts = dateInput.split('-');
    if (parts.length !== 3) return '';
    const [year, month, day] = parts;
    return `${month}-${day}-${year.slice(-2)}`;
}

/** Convert MM-DD-YY to YYYY-MM-DD */
export function mmDdYyToDateInput(mmddyy: string): string {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return '';
    const [mm, dd, yy] = parts;
    return `20${yy}-${mm}-${dd}`;
}

export default function ExceptionForm({
    draft,
    setDraft,
    onSubmit,
    onCancel,
    busy,
    submitLabel = 'Save',
}: {
    draft: ExceptionDraft;
    setDraft: (d: ExceptionDraft) => void;
    onSubmit: () => void;
    onCancel?: () => void;
    busy: boolean;
    submitLabel?: string;
}) {
    const canSubmit =
        draft.date_input.length > 0 && draft.reason.trim().length > 0 && !busy;

    function handleEmptyToggle(checked: boolean) {
        if (checked) {
            setDraft({
                ...draft,
                empty: true,
                p1: DEFAULT_PERIODS.p1,
                p2: DEFAULT_PERIODS.p2,
                p3: DEFAULT_PERIODS.p3,
                p4: DEFAULT_PERIODS.p4,
            });
        } else {
            setDraft({ ...draft, empty: false });
        }
    }

    function applyTemplate(
        template: (typeof SCHEDULE_TEMPLATES)[keyof typeof SCHEDULE_TEMPLATES]
    ) {
        setDraft({
            ...draft,
            p1: template.p1,
            p2: template.p2,
            p3: template.p3,
            p4: template.p4,
            empty: false,
        });
    }

    return (
        <div className="grid grid-cols-1 gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <Label htmlFor="exc-date">Date</Label>
                    <Input
                        id="exc-date"
                        type="date"
                        value={draft.date_input}
                        onChange={(e) =>
                            setDraft({ ...draft, date_input: e.target.value })
                        }
                        className="mt-1 font-mono"
                    />
                </div>
                <div>
                    <Label htmlFor="exc-reason">Reason</Label>
                    <Input
                        id="exc-reason"
                        value={draft.reason}
                        onChange={(e) =>
                            setDraft({ ...draft, reason: e.target.value })
                        }
                        placeholder="e.g. PA Day, Assembly..."
                        className="mt-1"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 py-1">
                <Checkbox
                    id="exc-empty"
                    checked={draft.empty}
                    onCheckedChange={(v) => handleEmptyToggle(Boolean(v))}
                />
                <Label htmlFor="exc-empty" className="cursor-pointer">
                    Day off (no school)
                </Label>
            </div>

            <div
                className={
                    draft.empty
                        ? 'opacity-40 pointer-events-none select-none'
                        : ''
                }
            >
                <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Period times
                    </p>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs gap-1.5"
                                disabled={draft.empty || busy}
                            >
                                <Clock size={14} />
                                Apply Template
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            {(
                                Object.entries(SCHEDULE_TEMPLATES) as [
                                    keyof typeof SCHEDULE_TEMPLATES,
                                    (typeof SCHEDULE_TEMPLATES)[keyof typeof SCHEDULE_TEMPLATES],
                                ][]
                            ).map(([key, template]) => (
                                <DropdownMenuItem
                                    key={key}
                                    onSelect={() => applyTemplate(template)}
                                    className="cursor-pointer"
                                >
                                    <span className="text-sm">
                                        {template.label}
                                    </span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <Label htmlFor="exc-p1">Period 1</Label>
                        <Input
                            id="exc-p1"
                            value={draft.p1}
                            onChange={(e) =>
                                setDraft({ ...draft, p1: e.target.value })
                            }
                            placeholder={DEFAULT_PERIODS.p1}
                            className="mt-1 font-mono text-sm"
                        />
                    </div>
                    <div>
                        <Label htmlFor="exc-p2">Period 2</Label>
                        <Input
                            id="exc-p2"
                            value={draft.p2}
                            onChange={(e) =>
                                setDraft({ ...draft, p2: e.target.value })
                            }
                            placeholder={DEFAULT_PERIODS.p2}
                            className="mt-1 font-mono text-sm"
                        />
                    </div>
                    <div>
                        <Label htmlFor="exc-p3">Period 3</Label>
                        <Input
                            id="exc-p3"
                            value={draft.p3}
                            onChange={(e) =>
                                setDraft({ ...draft, p3: e.target.value })
                            }
                            placeholder={DEFAULT_PERIODS.p3}
                            className="mt-1 font-mono text-sm"
                        />
                    </div>
                    <div>
                        <Label htmlFor="exc-p4">Period 4</Label>
                        <Input
                            id="exc-p4"
                            value={draft.p4}
                            onChange={(e) =>
                                setDraft({ ...draft, p4: e.target.value })
                            }
                            placeholder={DEFAULT_PERIODS.p4}
                            className="mt-1 font-mono text-sm"
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
                {onCancel && (
                    <Button variant="ghost" onClick={onCancel} disabled={busy}>
                        Cancel
                    </Button>
                )}
                <Button onClick={onSubmit} disabled={!canSubmit}>
                    {submitLabel}
                </Button>
            </div>
        </div>
    );
}
