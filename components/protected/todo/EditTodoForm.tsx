'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    clampPriority,
    parseDateFromInput,
    toDateInputValue,
} from '@/components/protected/todo/utils';
import type { TodoEditDraft } from '@/components/protected/todo/utils';

function EditTodoForm({
    draft,
    setDraft,
    onSave,
    onCancel,
    busy,
}: {
    draft: TodoEditDraft;
    setDraft: (next: TodoEditDraft) => void;
    onSave: () => Promise<void>;
    onCancel: () => void;
    busy: boolean;
}) {
    const canSave = draft.title.trim().length > 0 && !busy;

    return (
        <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
            <div className="grid grid-cols-1 gap-3">
                <div>
                    <Label htmlFor="edit-title">Title</Label>
                    <Input
                        id="edit-title"
                        value={draft.title}
                        onChange={(e) =>
                            setDraft({ ...draft, title: e.target.value })
                        }
                        className="mt-1"
                    />
                </div>

                <div>
                    <Label htmlFor="edit-desc">Description</Label>
                    <Input
                        id="edit-desc"
                        value={draft.description}
                        onChange={(e) =>
                            setDraft({ ...draft, description: e.target.value })
                        }
                        className="mt-1"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <Label htmlFor="edit-due">Due</Label>
                        <Input
                            id="edit-due"
                            type="date"
                            value={toDateInputValue(draft.due)}
                            onChange={(e) =>
                                setDraft({
                                    ...draft,
                                    due: parseDateFromInput(e.target.value),
                                })
                            }
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <Label htmlFor="edit-priority">Priority</Label>
                        <select
                            id="edit-priority"
                            value={draft.priority}
                            onChange={(e) =>
                                setDraft({
                                    ...draft,
                                    priority: clampPriority(
                                        Number(e.target.value)
                                    ),
                                })
                            }
                            className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value={1}>1 — Low</option>
                            <option value={2}>2 — Medium</option>
                            <option value={3}>3 — High</option>
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                    <Button variant="ghost" onClick={onCancel} disabled={busy}>
                        Cancel
                    </Button>
                    <Button onClick={onSave} disabled={!canSave}>
                        Save
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default EditTodoForm;
