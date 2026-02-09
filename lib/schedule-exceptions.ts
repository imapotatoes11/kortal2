'use server';

import { createClient } from '@/utils/supabase/server';

export interface ScheduleException {
    id: number;
    date_mmddyy: string; // MM-DD-YY
    p1: string;
    p2: string;
    p3: string;
    p4: string;
    empty: boolean;
    reason: string;
}

function parseExceptionDate(mmddyy: string): Date {
    const parts = mmddyy.split('-');
    if (parts.length !== 3) return new Date(0);
    const [mm, dd, yy] = parts.map(Number);
    return new Date(2000 + yy, mm - 1, dd);
}

export async function getScheduleExceptions(): Promise<ScheduleException[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('schedule_exceptions')
        .select('*')
        .order('id', { ascending: true });

    if (error) {
        console.error('Error fetching schedule exceptions:', error);
        return [];
    }

    const mapped: ScheduleException[] = (data || []).map((row: any) => ({
        id: row.id,
        date_mmddyy: row['date-mmddyy'] ?? '',
        p1: row.p1 ?? '',
        p2: row.p2 ?? '',
        p3: row.p3 ?? '',
        p4: row.p4 ?? '',
        empty: Boolean(row.empty),
        reason: row.reason ?? '',
    }));

    mapped.sort((a, b) => {
        const dateA = parseExceptionDate(a.date_mmddyy);
        const dateB = parseExceptionDate(b.date_mmddyy);
        return dateA.getTime() - dateB.getTime();
    });

    return mapped;
}

export async function addScheduleException(
    date_mmddyy: string,
    p1: string,
    p2: string,
    p3: string,
    p4: string,
    empty: boolean,
    reason: string
): Promise<boolean> {
    const supabase = await createClient();
    const { error } = await supabase.from('schedule_exceptions').insert([
        {
            'date-mmddyy': date_mmddyy,
            p1,
            p2,
            p3,
            p4,
            empty,
            reason,
        },
    ]);

    if (error) {
        console.error('Error adding schedule exception:', error);
        return false;
    }

    return true;
}

export async function updateScheduleException(
    id: number,
    date_mmddyy: string,
    p1: string,
    p2: string,
    p3: string,
    p4: string,
    empty: boolean,
    reason: string
): Promise<boolean> {
    const supabase = await createClient();
    const { error } = await supabase
        .from('schedule_exceptions')
        .update({
            'date-mmddyy': date_mmddyy,
            p1,
            p2,
            p3,
            p4,
            empty,
            reason,
        })
        .eq('id', id);

    if (error) {
        console.error('Error updating schedule exception:', error);
        return false;
    }

    return true;
}

export async function deleteScheduleException(id: number): Promise<boolean> {
    const supabase = await createClient();
    const { error } = await supabase
        .from('schedule_exceptions')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting schedule exception:', error);
        return false;
    }

    return true;
}
