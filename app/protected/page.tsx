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
      {/*<div className="w-full">
        <div className="bg-accent text-sm p-3 px-5 rounded-md text-foreground flex gap-3 items-center">
          <InfoIcon size="16" strokeWidth={2} />
          This is a protected page that you can only see as an authenticated
          user
        </div>
      </div>*/}
      <div className="sm:w-full w-[85vw]">
        <div className="flex items-center min-h-[40dvh]">
          <Hero />
        </div>
        <div className="flex flex-row flex-wrap gap-4 sm:gap-16 justify-center items-start">
          {/*<Insert />*/}
          <TodoCard />
          <div className="flex flex-col gap-8 pt-6">
            <CurrentPeriod />
            <NextPeriod />
            <UpcomingEventsToday />
          </div>
        </div>
        <div className="flex items-center">
          <Insert />
        </div>
      </div>
      <div className="sm:min-w-[40vw] mx-auto">
        <UpcomingEventsThisWeek />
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
