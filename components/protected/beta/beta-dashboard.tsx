'use client';

import { ToastProvider } from './toast-context';
import StatusHeader from './status-header';
import ScheduleWidget from './schedule-widget';
import TodosWidget from './todos-widget';
import EventsWidget from './events-widget';
import AnnouncementsWidget from './announcements-widget';
import ExceptionsWidget from './exceptions-widget';

export default function BetaDashboard() {
    return (
        <ToastProvider>
            <div className="flex flex-col gap-6 pb-16">
                <StatusHeader />
                <ScheduleWidget />
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
                    <TodosWidget />
                    <div className="flex flex-col gap-4">
                        <EventsWidget />
                        <AnnouncementsWidget />
                        <ExceptionsWidget />
                    </div>
                </div>
            </div>
        </ToastProvider>
    );
}
