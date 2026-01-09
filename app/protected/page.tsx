import DevelopmentRedirect from "@/components/kui/development-redirect";
import FetchDataSteps from "@/components/tutorial/fetch-data-steps";
import { Button } from "@/components/ui/button";
import { FormMessage, Message } from "@/components/form-message";
import { createClient } from "@/utils/supabase/server";
import { InfoIcon } from "lucide-react";
import { redirect } from "next/navigation";
import Hero from "@/components/protected/hero";
import Insert from "@/components/kalepwa/insert";
import CurrentPeriod from "@/components/kalepwa/current-period";
import NextPeriod from "@/components/kalepwa/next-period";
import {
  UpcomingEventsThisWeek,
  UpcomingEventsToday,
} from "@/components/protected/events";
import MessageHandler from "./message-handler";
import { TodoCard } from "@/components/protected/todo";
import { LightRays } from "@/components/magicui/light-rays";

export default async function ProtectedPage(props: {
  searchParams: Promise<Message>;
}) {
  const supabase = await createClient();
  const searchParams = await props.searchParams;
  const hasMessage =
    "success" in searchParams ||
    "error" in searchParams ||
    "message" in searchParams ||
    "deleted" in searchParams ||
    "updated" in searchParams;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-12">
      {hasMessage && <MessageHandler message={searchParams} />}
      <div className="sm:w-full w-[85vw]">
        <div className="flex items-center min-h-[40dvh]">
          <Hero />
          <LightRays />
        </div>
        {/* Mobile layout */}
        <div className="flex flex-col w-full items-center gap-4 sm:hidden">
          <TodoCard />
          <Insert />
          <CurrentPeriod />
          <NextPeriod />
          <UpcomingEventsToday />
          <UpcomingEventsThisWeek />
        </div>

        {/* Desktop layout */}
        <div className="hidden sm:flex flex-row flex-wrap gap-4 sm:gap-16 justify-center items-start">
          <div className="flex flex-col gap-8 pt-6">
            <TodoCard />
            <Insert />
          </div>
          <div className="flex flex-col gap-8 pt-6">
            <CurrentPeriod />
            <NextPeriod />
            <UpcomingEventsToday />
            <UpcomingEventsThisWeek />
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
