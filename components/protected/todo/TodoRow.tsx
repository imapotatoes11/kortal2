'use client';

import type { Todo } from '@/lib/todo';
import { Checkbox } from '@/components/ui/checkbox';
import { SquarePenIcon } from 'lucide-react';
import {
    clampPriority,
    formatPriorityText,
    formatShortDue,
    isOverdue,
    priorityClassName,
} from '@/components/protected/todo/utils';

function TodoRow({
    todo,
    onToggleCompleted,
    onStartEdit,
}: {
    todo: Todo;
    onToggleCompleted: (todo: Todo, nextCompleted: boolean) => void;
    onStartEdit: (todo: Todo) => void;
}) {
    const pr = clampPriority(Number(todo.priority ?? 2));
    const completed = Boolean(todo.completed);
    const overdue = isOverdue(todo.due ? new Date(todo.due) : null);

    return (
        <div
            className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-gray-800
                 bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900
                 transition-colors duration-150"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                    <Checkbox
                        checked={completed}
                        onCheckedChange={(v) =>
                            onToggleCompleted(todo, Boolean(v))
                        }
                        className="mt-1"
                        aria-label={
                            completed
                                ? 'Mark todo as incomplete'
                                : 'Mark todo as complete'
                        }
                    />

                    <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-start justify-between gap-3">
                                <h3
                                    className={[
                                        'font-medium',
                                        'text-gray-900 dark:text-gray-100',
                                        completed
                                            ? 'line-through opacity-70'
                                            : '',
                                    ].join(' ')}
                                >
                                    {todo.title}
                                </h3>

                                <div className="flex items-center gap-2 p-0 m-0 shrink-0 whitespace-nowrap">
                                    <div
                                        className={[
                                            'text-sm font-medium',
                                            priorityClassName(pr),
                                            'select-none',
                                            'leading-none',
                                        ].join(' ')}
                                        title={`Priority ${pr} (${formatPriorityText(pr)})`}
                                    >
                                        {pr}
                                    </div>

                                    <button
                                        className="hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md"
                                        onClick={() => onStartEdit(todo)}
                                    >
                                        <SquarePenIcon size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-start justify-between gap-3">
                                <p
                                    className={[
                                        'text-sm',
                                        'text-gray-500 dark:text-gray-400',
                                        'truncate',
                                        completed
                                            ? 'line-through opacity-70'
                                            : '',
                                    ].join(' ')}
                                    title={todo.description || ''}
                                >
                                    {todo.description}
                                </p>

                                <p
                                    className={[
                                        'text-sm',
                                        overdue
                                            ? 'text-red-600 dark:text-red-400'
                                            : 'text-gray-500 dark:text-gray-400',
                                        'shrink-0',
                                        'whitespace-nowrap',
                                    ].join(' ')}
                                    title={todo.due ? String(todo.due) : ''}
                                >
                                    {todo.due
                                        ? formatShortDue(new Date(todo.due))
                                        : ''}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TodoRow;
