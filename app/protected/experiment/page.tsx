import { createClient } from "@/utils/supabase/server";
import { InfoIcon } from "lucide-react";
import { redirect } from "next/navigation";
import QuoteCard from "@/components/quote-card";
import Hero from "@/components/protected/hero";
import PixelShiftingPage from "@/components/pixel-shifting";

export default async function ExperimentPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { data: quotes } = await supabase.from("quotes").select("*");

    if (!user) {
        return redirect("/sign-in");
    }

    return (
        <div className="flex-1 w-full flex flex-col gap-12">
            <div className="w-full">
                <div className="bg-accent text-sm p-3 px-5 rounded-md text-foreground flex gap-3 items-center">
                    <InfoIcon size="16" strokeWidth={2} />
                    This is an experiment page that you can only see as an authenticated user
                </div>
            </div>
            <div className="sm:w-full w-[85vw]">
                <Hero />
                {/* Pixel Shifting Component */}
                <div className="mt-8 mb-8">
                    <h2 className="font-bold text-2xl mb-4">Pixel Shifting Experiment</h2>
                    <PixelShiftingPage />
                </div>
            </div>
            <div className="mb-72">
                <h2 className="font-bold text-2xl mb-4">Experiment Data</h2>
                <QuoteCard quotes={quotes || []} />
            </div>
        </div>
    );
}