'use client';

import { ToastProvider } from './toast-context';
import StatusHeader from './status-header';
import ScheduleWidget from './schedule-widget';
import TodosWidget from './todos-widget';
import EventsWidget from './events-widget';
import AnnouncementsWidget from './announcements-widget';
import ExceptionsWidget from './exceptions-widget';
import { LightRays } from '@/components/magicui/light-rays';

export default function V2Dashboard() {
    return (
        <ToastProvider>
            <LightRays />
            <div className="flex flex-col gap-6 pb-12">
                <StatusHeader />
                <ScheduleWidget />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TodosWidget />
                    <EventsWidget />
                    <AnnouncementsWidget />
                    <ExceptionsWidget />
                </div>
            </div>
        </ToastProvider>
    );
}
