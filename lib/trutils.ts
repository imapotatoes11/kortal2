'use server';

import { encodedRedirect } from '@/utils/utils';
import { createClient } from '@/utils/supabase/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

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
    // Format as local datetime string to match storage format (YYYY-MM-DDTHH:MM)
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const localDatetime = `${year}-${month}-${day}T${hours}:${minutes}`;

    const { data } = await supabase
        .from('events')
        .select('*')
        .gt('datetime', localDatetime)
        .order('datetime', { ascending: true })
        .limit(1)
        .single();
    console.log(data);
    return data;
}

export async function getUpcomingEventsToday() {
    const supabase = await createClient();
    const now = new Date();

    // Format current datetime as local string (YYYY-MM-DDTHH:MM)
    const formatLocalDatetime = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    // End of today (23:59)
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const { data } = await supabase
        .from('events')
        .select('*')
        .gt('datetime', formatLocalDatetime(now))
        .lte('datetime', formatLocalDatetime(endOfToday))
        .order('datetime', { ascending: true });
    return data;
}

export async function getUpcomingEventsThisWeek() {
    const supabase = await createClient();
    const now = new Date();
    const weekFromNow = new Date();
    weekFromNow.setDate(now.getDate() + 7);

    // Format as local datetime strings to match storage format (YYYY-MM-DDTHH:MM)
    const formatLocalDatetime = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const { data } = await supabase
        .from('events')
        .select('*')
        .gt('datetime', formatLocalDatetime(now))
        .lt('datetime', formatLocalDatetime(weekFromNow))
        .order('datetime', { ascending: true });
    return data;
}

export async function getAllEvents() {
    const supabase = await createClient();
    const { data } = await supabase
        .from('events')
        .select('*')
        .order('datetime', { ascending: false });
    return data;
}
