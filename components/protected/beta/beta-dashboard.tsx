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
            <div className="flex flex-col gap-6 pb-12">
                <StatusHeader />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        <TodosWidget />
                        <EventsWidget />
                    </div>
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <ScheduleWidget />
                        <ExceptionsWidget />
                        <AnnouncementsWidget />
                    </div>
                </div>
            </div>
        </ToastProvider>
    );
}