import { signOutAction } from '@/app/actions';
import { hasEnvVars } from '@/utils/supabase/check-env-vars';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { createClient } from '@/utils/supabase/server';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from './ui/dialog';
import EventForm from './create-event-form';

export default async function AuthButton() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();
    // const { data: profile } = await supabase.from("display_names").select("*").eq("id", user?.id).single();
    const { data: profile } = await supabase
        .from('display_names')
        .select('*')
        .eq('email', user?.email)
        .limit(1)
        .single();

    if (!hasEnvVars) {
        return (
            <>
                <div className="flex gap-4 items-center">
                    <div>
                        <Badge
                            variant={'default'}
                            className="font-normal pointer-events-none"
                        >
                            Please update .env.local file with anon key and url
                        </Badge>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            asChild
                            size="sm"
                            variant={'outline'}
                            disabled
                            className="opacity-75 cursor-none pointer-events-none"
                        >
                            <Link href="/sign-in">Sign in</Link>
                        </Button>
                        <Button
                            asChild
                            size="sm"
                            variant={'default'}
                            disabled
                            className="opacity-75 cursor-none pointer-events-none"
                        >
                            <Link href="/sign-up">Sign up</Link>
                        </Button>
                    </div>
                </div>
            </>
        );
    }
    return user ? (
        <div className="flex items-center gap-4">
            {(() => {
                const hour = new Date().getHours();
                if (hour < 12) return 'Good Morning';
                if (hour < 17) return 'Good Afternoon';
                return 'Good Evening';
            })()}
            , {profile?.display_name}!
            <div className="flex items-center gap-2">
                <Button asChild variant="outline">
                    <Link href="/protected/beta">Beta Dashboard</Link>
                </Button>
                {/* <Button variant="default">
          New Event
        </Button> */}
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="default">New Event</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Event</DialogTitle>
                            <DialogDescription className="flex flex-col gap-2 justify-start align-left text-lg-text-black dark:text-white">
                                <p className="text-sm">
                                    Fill out the form below to create a new
                                    event.
                                </p>
                                <EventForm />
                                {/* <form>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label htmlFor="event-name" className="block text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <input
                        id="event-name"
                        name="eventName"
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="event-date" className="block text-sm font-medium text-gray-700">
                        Date
                      </label>
                      <input
                        id="event-date"
                        name="eventDate"
                        type="date"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="event-location" className="block text-sm font-medium text-gray-700">
                        Location
                      </label>
                      <input
                        id="event-location"
                        name="eventLocation"
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="event-description" className="block text-sm font-medium text-gray-700">
                        Description
                      </label>
                      <textarea
                        id="event-description"
                        name="eventDescription"
                        rows={4}
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        // className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                        variant="outline"
                      >
                        Create Event
                      </Button>
                    </div>
                  </div>
                </form> */}
                            </DialogDescription>
                        </DialogHeader>
                        {/* <DialogFooter>
              <DialogClose>
                <Button variant="default">Close</Button>
              </DialogClose>
            </DialogFooter> */}
                    </DialogContent>
                </Dialog>
                <form action={signOutAction}>
                    <Button type="submit" variant={'outline'}>
                        Sign out
                    </Button>
                </form>
            </div>
        </div>
    ) : (
        <div className="flex gap-2">
            <Button asChild size="sm" variant={'outline'}>
                <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild size="sm" variant={'default'}>
                <Link href="/sign-up">Sign up</Link>
            </Button>
        </div>
    );
}
