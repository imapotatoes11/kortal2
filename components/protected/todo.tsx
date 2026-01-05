"use client";

import { useEffect, useMemo, useState } from "react";
import type { Todo } from "@/lib/todo";
import { getTodos, addTodo, updateTodo, deleteTodo } from "@/lib/todo";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CogIcon,
  EllipsisIcon,
  PlusCircleIcon,
  SquarePenIcon,
} from "lucide-react";

type Priority = 1 | 2 | 3;

function clampPriority(n: number): Priority {
  if (n <= 1) return 1;
  if (n >= 3) return 3;
  return 2;
}

function formatPriorityText(p: number) {
  const pr = clampPriority(p);
  if (pr === 1) return "Low";
  if (pr === 2) return "Medium";
  return "High";
}

function priorityClassName(p: number) {
  const pr = clampPriority(p);
  if (pr === 3) return "text-red-600 dark:text-red-400";
  if (pr === 1) return "text-gray-500 dark:text-gray-400";
  return "text-blue-600 dark:text-blue-400";
}

function toDateInputValue(d: Date | null): string {
  if (!d) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateFromInput(v: string): Date | null {
  if (!v) return null;
  // Interpret as local date midnight
  const [y, m, d] = v.split("-").map((x) => Number(x));
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatShortDue(due: Date | null): string {
  if (!due) return "";
  return due.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function normalizeTodoForEditing(todo: Todo) {
  return {
    id: todo.id,
    title: todo.title ?? "",
    description: todo.description ?? "",
    due: todo.due ? new Date(todo.due) : null,
    priority: clampPriority(Number(todo.priority ?? 2)),
    completed: Boolean(todo.completed),
  };
}

type TodoDraft = {
  title: string;
  description: string;
  due: Date | null;
  priority: Priority;
};

type TodoEditDraft = TodoDraft & {
  id: string;
  completed: boolean;
};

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

  return (
    <div
      className="w-full text-left p-4 rounded-lg shadow-lg
                 bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900
                 transition-colors duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <Checkbox
            checked={completed}
            onCheckedChange={(v) => onToggleCompleted(todo, Boolean(v))}
            className="mt-1"
            aria-label={
              completed ? "Mark todo as incomplete" : "Mark todo as complete"
            }
          />

          <div className="flex-1 min-w-0">
            <div className="flex flex-col gap-1">
              <div className="flex items-start justify-between gap-3">
                <h3
                  className={[
                    "font-medium",
                    "text-gray-900 dark:text-gray-100",
                    completed ? "line-through opacity-70" : "",
                  ].join(" ")}
                >
                  {todo.title}
                </h3>

                <div className="flex items-center gap-2 p-0 m-0 shrink-0 whitespace-nowrap">
                  <div
                    className={[
                      "text-sm font-medium",
                      priorityClassName(pr),
                      "select-none",
                      "leading-none",
                    ].join(" ")}
                    title={`Priority ${pr} (${formatPriorityText(pr)})`}
                  >
                    {pr}
                  </div>

                  {/*<Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onStartEdit(todo)}
                    aria-label="Edit todo"
                    title="Edit"
                  >
                    <EllipsisIcon size={24} />
                  </Button>*/}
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
                    "text-sm",
                    "text-gray-500 dark:text-gray-400",
                    "truncate",
                    completed ? "line-through opacity-70" : "",
                  ].join(" ")}
                  title={todo.description || ""}
                >
                  {todo.description}
                </p>

                <p
                  className={[
                    "text-sm",
                    "text-gray-500 dark:text-gray-400",
                    "shrink-0",
                    "whitespace-nowrap",
                  ].join(" ")}
                  title={todo.due ? String(todo.due) : ""}
                >
                  {todo.due ? formatShortDue(new Date(todo.due)) : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddTodoForm({
  onCreate,
  busy,
}: {
  onCreate: (draft: TodoDraft) => Promise<void>;
  busy: boolean;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [due, setDue] = useState<Date | null>(null);
  const [priority, setPriority] = useState<Priority>(2);

  const canSubmit = title.trim().length > 0 && !busy;

  async function submit() {
    if (!canSubmit) return;
    await onCreate({
      title: title.trim(),
      description: description.trim(),
      due,
      priority,
    });
    setTitle("");
    setDescription("");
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
            <Label htmlFor="todo-desc">Description (optional)</Label>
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
                onChange={(e) => setDue(parseDateFromInput(e.target.value))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="todo-priority">Priority</Label>
              <select
                id="todo-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(clampPriority(Number(e.target.value)))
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
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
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
                setDraft({ ...draft, due: parseDateFromInput(e.target.value) })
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
                  priority: clampPriority(Number(e.target.value)),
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

export function TodoCard() {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [manageOpen, setManageOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);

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

  const incompleteTodos = useMemo(() => {
    return (todos || []).filter((t) => !t.completed);
  }, [todos]);

  const completedTodos = useMemo(() => {
    return (todos || []).filter((t) => t.completed);
  }, [todos]);

  async function handleCreate(draft: TodoDraft) {
    setBusy(true);
    try {
      await addTodo(draft.title, draft.description, draft.due, draft.priority);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleCompleted(todo: Todo, nextCompleted: boolean) {
    setBusy(true);
    try {
      const t = normalizeTodoForEditing(todo);
      await updateTodo(
        t.id,
        t.title,
        t.description,
        t.due,
        t.priority,
        nextCompleted,
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      await deleteTodo(id);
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
        await updateTodo(
          t.id,
          t.title,
          t.description,
          t.due,
          t.priority,
          false,
        );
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
        await deleteTodo(todo.id);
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
      await updateTodo(
        editing.id,
        editing.title.trim(),
        editing.description.trim(),
        editing.due,
        editing.priority,
        editing.completed,
      );
      setEditing(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-4 min-w-96 rounded-lg bg-white dark:bg-black shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Todos
          </h2>
          {/*<Button variant="secondary" size="sm" disabled>
            Manage
          </Button>*/}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 min-w-96 rounded-lg bg-white dark:bg-black shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Todos
        </h2>

        <div className="flex items-center gap-0">
          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <PlusCircleIcon size={24} />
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
              <Button variant="ghost" size="icon">
                <EllipsisIcon size={24} />
              </Button>
            </DialogTrigger>

            <DialogContent
              className={[
                "w-[95vw] max-w-3xl overflow-hidden",
                editing ? "max-h-[95vh]" : "max-h-[85vh]",
              ].join(" ")}
            >
              <DialogHeader>
                <DialogTitle>Manage Todos</DialogTitle>
                <DialogDescription>
                  Add, edit, delete, or uncomplete completed items.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {editing ? (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">Editing</h3>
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
                  <div>
                    {/*<h3 className="text-sm font-semibold">Add a Todo</h3>
                  <AddTodoForm onCreate={handleCreate} busy={busy} />*/}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">All Todos</h3>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleUncompleteAllCompleted}
                        disabled={busy || completedTodos.length === 0}
                        title="Unmark completed todos"
                      >
                        Uncomplete completed
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDeleteCompleted}
                        disabled={busy || completedTodos.length === 0}
                        title="Delete completed todos"
                      >
                        Delete completed
                      </Button>
                    </div>
                  </div>

                  <div
                    className={[
                      "overflow-y-auto overflow-x-hidden pr-1 space-y-2",
                      editing ? "max-h-[28vh]" : "max-h-[55vh]",
                    ].join(" ")}
                  >
                    {(todos || []).length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        No todos yet.
                      </p>
                    ) : (
                      (todos || []).map((todo) => {
                        const pr = clampPriority(Number(todo.priority ?? 2));
                        return (
                          <div
                            key={todo.id}
                            className="rounded-lg border border-gray-200 dark:border-gray-800 p-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Checkbox
                                  checked={Boolean(todo.completed)}
                                  onCheckedChange={(v) =>
                                    handleToggleCompleted(todo, Boolean(v))
                                  }
                                  className="mt-1"
                                />

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <p
                                          className={[
                                            "font-medium",
                                            todo.completed
                                              ? "line-through opacity-70"
                                              : "",
                                          ].join(" ")}
                                        >
                                          {todo.title}
                                        </p>
                                        <span
                                          className={[
                                            "text-xs font-medium",
                                            priorityClassName(pr),
                                          ].join(" ")}
                                          title={`Priority ${pr} (${formatPriorityText(pr)})`}
                                        >
                                          {pr}
                                        </span>
                                      </div>

                                      {todo.description && (
                                        <p
                                          className={[
                                            "text-sm text-gray-500 dark:text-gray-400 mt-1",
                                            todo.completed
                                              ? "line-through opacity-70"
                                              : "",
                                          ].join(" ")}
                                        >
                                          {todo.description}
                                        </p>
                                      )}

                                      {todo.due && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                          Due{" "}
                                          {formatShortDue(new Date(todo.due))}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="mt-2 flex items-center gap-2">
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => startEdit(todo)}
                                      disabled={busy}
                                    >
                                      Edit
                                    </Button>
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      onClick={() => handleDelete(todo.id)}
                                      disabled={busy}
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
                <Button variant="secondary" onClick={refresh} disabled={busy}>
                  Refresh
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {(todos || []).length === 0 ? (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          No todos yet. Click <span className="font-medium">Manage</span> to add
          one.
        </div>
      ) : incompleteTodos.length === 0 ? (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          All caught up. Completed todos are available in{" "}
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
