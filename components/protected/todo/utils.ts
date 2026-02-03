import type { Todo } from '@/lib/todo';

type Priority = 1 | 2 | 3;

type TodoDraft = {
    title: string;
    description: string;
    due: Date | null;
    priority: Priority;
};

type TodoEditDraft = TodoDraft & {
    id: number;
    completed: boolean;
};

function clampPriority(n: number): Priority {
    if (n <= 1) return 1;
    if (n >= 3) return 3;
    return 2;
}

function formatPriorityText(p: number) {
    const pr = clampPriority(p);
    if (pr === 1) return 'Low';
    if (pr === 2) return 'Medium';
    return 'High';
}

function priorityClassName(p: number) {
    const pr = clampPriority(p);
    if (pr === 3) return 'text-red-600 dark:text-red-400';
    if (pr === 1) return 'text-gray-500 dark:text-gray-400';
    return 'text-blue-600 dark:text-blue-400';
}

function toDateInputValue(d: Date | null): string {
    if (!d) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function parseDateFromInput(v: string): Date | null {
    if (!v) return null;
    const [y, m, d] = v.split('-').map((x) => Number(x));
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
}

function formatShortDue(due: Date | null): string {
    if (!due) return '';
    return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(due: Date | null): boolean {
    if (!due) return false;
    const dueDate = new Date(due);
    const today = new Date();
    dueDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
}

function normalizeTodoForEditing(todo: Todo): TodoEditDraft {
    return {
        id: todo.id,
        title: todo.title ?? '',
        description: todo.description ?? '',
        due: todo.due ? new Date(todo.due) : null,
        priority: clampPriority(Number(todo.priority ?? 2)),
        completed: Boolean(todo.completed),
    };
}

export type { Priority, TodoDraft, TodoEditDraft };
export {
    clampPriority,
    formatPriorityText,
    priorityClassName,
    toDateInputValue,
    parseDateFromInput,
    formatShortDue,
    isOverdue,
    normalizeTodoForEditing,
};
