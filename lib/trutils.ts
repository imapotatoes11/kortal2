"use server";

import { encodedRedirect } from "@/utils/utils";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getNextEvent() {
    const supabase = await createClient();
    // const { data: event } = await supabase.from("events").select("*").order("date", { ascending: true }).limit(1).single();
    const now = new Date();
    const { data } =
        await supabase
            .from("events")
            .select("*")
            .gt("datetime", now.toISOString())
            .order("datetime", { ascending: true })
            .limit(1)
            .single();
    console.log(data);
    return data;
}