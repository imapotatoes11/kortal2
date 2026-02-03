import DevelopmentRedirect from '@/components/kui/development-redirect';
import FetchDataSteps from '@/components/tutorial/fetch-data-steps';
import { Button } from '@/components/ui/button';
import { FormMessage, Message } from '@/components/form-message';
import { createClient } from '@/utils/supabase/server';
import { InfoIcon } from 'lucide-react';
import { redirect } from 'next/navigation';
import Hero from '@/components/protected/hero';
import Insert from '@/components/kalepwa/insert';
import CurrentPeriod from '@/components/kalepwa/current-period';
import NextPeriod from '@/components/kalepwa/next-period';
import {
    UpcomingEventsThisWeek,
    UpcomingEventsToday,
} from '@/components/protected/events';
import MessageHandler from './message-handler';
import { TodoCard } from '@/components/protected/todo';
import { LightRays } from '@/components/magicui/light-rays';
import AnnouncementsCard from '@/components/protected/announcements-card';

export default async function ProtectedPage(props: {
    searchParams: Promise<Message>;
}) {
    const supabase = await createClient();
    const searchParams = await props.searchParams;
    const hasMessage =
        'success' in searchParams ||
        'error' in searchParams ||
        'message' in searchParams ||
        'deleted' in searchParams ||
        'updated' in searchParams;

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect('/sign-in');
    }

    return (
        <div className="flex-1 w-full flex flex-col gap-12">
            {hasMessage && <MessageHandler message={searchParams} />}
            <LightRays />
            <div className="w-full">
                <div className="flex items-center min-h-[40svh]">
                    <Hero />
                </div>
                <div className="w-full mt-6">
                    <AnnouncementsCard />
                </div>
                {/* Mobile layout */}
                <div className="flex flex-col w-full gap-4 sm:hidden">
                    <TodoCard />
                    <Insert />
                    <CurrentPeriod />
                    <NextPeriod />
                    <UpcomingEventsToday />
                    <UpcomingEventsThisWeek />
                </div>

                {/* Desktop layout */}
                <div className="hidden sm:flex flex-col gap-8 w-full items-center pt-6">
                    <div className="flex flex-row gap-4 w-full justify-center">
                        <div className="flex flex-col gap-8 max-w-[30vw]">
                            <TodoCard />
                            <Insert />
                        </div>
                        <div className="flex flex-col gap-8 max-w-[30vw]">
                            <UpcomingEventsToday />
                            <UpcomingEventsThisWeek />
                        </div>
                    </div>
                    <div className="flex flex-row gap-4 w-full max-w-4xl justify-center">
                        <CurrentPeriod />
                        <NextPeriod />
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-center gap-2">
                {/* <Button onClick={() => redirect('/protected/test')}>Test</Button> */}
                <DevelopmentRedirect />
                <DevelopmentRedirect
                    redirect="/protected/experiment"
                    text="experiment"
                />
            </div>
        </div>
    );
}
