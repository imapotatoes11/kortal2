'use client';

// Fallback schedule generator (no Supabase)
// Mirrors the Python logic provided by the user, excluding Supabase exceptions.

export type Period = {
    period: string;
    course: string;
    name: string;
    teacher: string;
    room: string;
    time1: string;
    time2: string;
};

export type ScheduleResponse = {
    date: string; // MM-DD-YY
    periods: Period[];
};

// Helpers to construct period entries (regenerate every semester as needed)
const p1 = (p: string, t1: string, t2: string): Period => ({
    period: p,
    course: 'SCH4U1-21',
    name: 'Chemistry',
    teacher: 'N. Sivaharan',
    room: '268',
    time1: t1,
    time2: t2,
});

const p2 = (p: string, t1: string, t2: string): Period => ({
    period: p,
    course: 'AMK4M1-22',
    name: 'Keyboard Music',
    teacher: 'E. Luo',
    room: '227',
    time1: t1,
    time2: t2,
});

const p3 = (p: string, t1: string, t2: string): Period => ({
    period: p,
    course: 'CLN4U1-23',
    name: 'Canadian and International Law',
    teacher: 'M. Melessanakis',
    room: '132',
    time1: t1,
    time2: t2,
});

const p4 = (p: string, t1: string, t2: string): Period => ({
    period: p,
    course: 'spare',
    name: '',
    teacher: '',
    room: '',
    time1: t1,
    time2: t2,
});

function generateSchedule(isEvenDay: boolean, isLateStart: boolean): Period[] {
    if (isLateStart) {
        if (isEvenDay) {
            return [
                p2('1', '9:55 AM', '10:55 AM'),
                p1('2', '11:00 AM', '12:00 PM'),
                p4('3', '1:05 PM', '2:10 PM'),
                p3('4', '2:15 PM', '3:15 PM'),
            ];
        } else {
            return [
                p1('1', '9:55 AM', '10:55 AM'),
                p2('2', '11:00 AM', '12:00 PM'),
                p3('3', '1:05 PM', '2:10 PM'),
                p4('4', '2:15 PM', '3:15 PM'),
            ];
        }
    } else {
        if (isEvenDay) {
            return [
                p2('1', '9:00 AM', '10:20 AM'),
                p1('2', '10:25 AM', '11:40 AM'),
                p4('3', '12:40 PM', '1:55 PM'),
                p3('4', '2:00 PM', '3:15 PM'),
            ];
        } else {
            return [
                p1('1', '9:00 AM', '10:20 AM'),
                p2('2', '10:25 AM', '11:40 AM'),
                p3('3', '12:40 PM', '1:55 PM'),
                p4('4', '2:00 PM', '3:15 PM'),
            ];
        }
    }
}

// Utility: get number of days in a month
function daysInMonth(year: number, monthIndex0: number): number {
    // monthIndex0: 0..11
    return new Date(year, monthIndex0 + 1, 0).getDate();
}

// Compute last two Wednesdays of the month (1=Mon... per JS getDay(): 0=Sun, 3=Wed)
function lastTwoWednesdays(year: number, monthIndex0: number): number[] {
    const lastDay = daysInMonth(year, monthIndex0);
    const weds: number[] = [];
    for (let d = lastDay; d >= 1; d--) {
        const wd = new Date(year, monthIndex0, d).getDay();
        if (wd === 3) weds.push(d);
        if (weds.length === 2) break;
    }
    return weds;
}

// Parse MM-DD-YY into a JS Date (local), mapping like the UI does
function parseMmDdYy(dateStr: string): Date {
    const [mmStr, ddStr, yyStr] = dateStr.split('-');
    const mm = Number(mmStr);
    const dd = Number(ddStr);
    const yy = Number(yyStr);
    const fullYear = yy < 70 ? 2000 + yy : 1900 + yy;
    return new Date(fullYear, mm - 1, dd);
}

export function getScheduleForDate(dateStr: string): ScheduleResponse {
    const currentDate = parseMmDdYy(dateStr);

    const weekday = currentDate.getDay(); // 0=Sun ... 6=Sat
    if (weekday >= 6 || weekday === 0) {
        // Weekend: Saturday (6) or Sunday (0)
        return { date: dateStr, periods: [] };
    }

    const year = currentDate.getFullYear();
    const month0 = currentDate.getMonth();
    const dayNumber = currentDate.getDate();

    const lastWeds = lastTwoWednesdays(year, month0);
    const isEvenDay = dayNumber % 2 === 0;
    const isLateStart = lastWeds.includes(dayNumber);

    const schedule = generateSchedule(isEvenDay, isLateStart);
    return { date: dateStr, periods: schedule };
}
