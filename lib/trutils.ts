"use server";

import { encodedRedirect } from "@/utils/utils";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export interface Event {
  id: string;
  datetime: string;
  name: string;
  type: string;
  description: string;
  all_day: boolean;
  location: string;
  date_mmddyy: string;
}

export async function getNextEvent() {
  const supabase = await createClient();
  // const { data: event } = await supabase.from("events").select("*").order("date", { ascending: true }).limit(1).single();
  const now = new Date();
  const { data } = await supabase
    .from("events")
    .select("*")
    .gt("datetime", now.toISOString())
    .order("datetime", { ascending: true })
    .limit(1)
    .single();
  console.log(data);
  return data;
}

export async function getUpcomingEventsToday() {
  const supabase = await createClient();
  const now = ((d) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${String(d.getFullYear()).slice(-2)}`)(
    new Date(),
  );
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("date-mmddyy", now)
    .order("datetime", { ascending: true });
  return data;
}

export async function getUpcomingEventsThisWeek() {
  const supabase = await createClient();
  const now = new Date();
  const weekFromNow = new Date();
  weekFromNow.setDate(now.getDate() + 7);
  const { data } = await supabase
    .from("events")
    .select("*")
    .gt("datetime", now.toISOString())
    .lt("datetime", weekFromNow.toISOString())
    .order("datetime", { ascending: true });
  return data;
}
