"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { encodedRedirect } from "@/utils/utils";

export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  created_at: Date;
  due: Date | null;
  priority: number; // 1 (low) to 3 (high)
}

export async function getTodos(): Promise<Todo[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("todo")
    .select("*")
    .order("priority", { ascending: false })
    .order("due", { ascending: true });

  // Parse the due field from string to Date if it's not null
  return (data || []).map((todo) => ({
    ...todo,
    created_at: new Date(todo.created_at),
    due: todo.due ? new Date(todo.due) : null,
  }));
}

export async function addTodo(
  title: string,
  description: string,
  due: Date | null,
  priority: number,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("todo").insert([
    {
      title,
      description,
      due: due ? due.toISOString() : null,
      priority,
      completed: false,
    },
  ]);

  if (error) {
    console.error("Error adding todo:", error);
    // throw new Error("Failed to add todo");
    encodedRedirect("error", "/protected", "Failed to add todo");
    return;
  }

  encodedRedirect("success", "/protected", "Todo added successfully");
}

export async function updateTodo(
  id: string,
  title: string,
  description: string,
  due: Date | null,
  priority: number,
  completed: boolean,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("todo")
    .update({
      title,
      description,
      due: due ? due.toISOString() : null,
      priority,
      completed,
    })
    .eq("id", id);

  if (error) {
    console.error("Error updating todo:", error);
    // throw new Error("Failed to update todo");
    encodedRedirect("error", "/protected", "Failed to update todo");
    return;
  }

  encodedRedirect("success", "/protected", "Todo updated successfully");
}

export async function deleteTodo(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("todo").delete().eq("id", id);

  if (error) {
    console.error("Error deleting todo:", error);
    // throw new Error("Failed to delete todo");
    encodedRedirect("error", "/protected", "Failed to delete todo");
    return;
  }

  encodedRedirect("success", "/protected", "Todo deleted successfully");
}
