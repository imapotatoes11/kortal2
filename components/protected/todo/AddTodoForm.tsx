'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    clampPriority,
    parseDateFromInput,
    toDateInputValue,
} from '@/components/protected/todo/utils';
import type { Priority, TodoDraft } from '@/components/protected/todo/utils';

function AddTodoForm({
    onCreate,
    busy,
}: {
    onCreate: (draft: TodoDraft) => Promise<boolean>;
    busy: boolean;
}) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [due, setDue] = useState<Date | null>(null);
    const [priority, setPriority] = useState<Priority>(2);

    const canSubmit = title.trim().length > 0 && !busy;

    async function submit() {
        if (!canSubmit) return;
        const ok = await onCreate({
            title: title.trim(),
            description: description.trim(),
            due,
            priority,
        });

        if (!ok) return;

        setTitle('');
        setDescription('');
        setDue(null);
        setPriority(2);
    }

    return (
        <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                    <Label htmlFor="todo-title">Title</Label>
                    <Input
                        id="todo-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Add a todo..."
                        className="mt-1"
                    />

                    <div className="mt-3">
                        <Label htmlFor="todo-desc">
                            Description (optional)
                        </Label>
                        <Input
                            id="todo-desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Details..."
                            className="mt-1"
                        />
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label htmlFor="todo-due">Due (optional)</Label>
                            <Input
                                id="todo-due"
                                type="date"
                                value={toDateInputValue(due)}
                                onChange={(e) =>
                                    setDue(parseDateFromInput(e.target.value))
                                }
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="todo-priority">Priority</Label>
                            <select
                                id="todo-priority"
                                value={priority}
                                onChange={(e) =>
                                    setPriority(
                                        clampPriority(Number(e.target.value))
                                    )
                                }
                                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value={1}>1 — Low</option>
                                <option value={2}>2 — Medium</option>
                                <option value={3}>3 — High</option>
                            </select>
                        </div>
                    </div>
                </div>

                <Button
                    variant="default"
                    onClick={submit}
                    disabled={!canSubmit}
                    className="mt-6"
                >
                    Add
                </Button>
            </div>
        </div>
    );
}

export default AddTodoForm;
