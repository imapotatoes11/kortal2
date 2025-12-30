"use client";

import { useState } from "react";
import {
  Event,
  getUpcomingEventsToday,
  getUpcomingEventsThisWeek,
} from "@/lib/trutils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CalendarIcon, Clock, MapPin, Info } from "lucide-react";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const [open, setOpen] = useState(false);

  const formatDateTime = (datetime: string, allDay: boolean) => {
    if (allDay) return "All Day";
    const date = new Date(datetime);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatFullDate = (datetime: string) => {
    const date = new Date(datetime);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="w-full text-left p-4 rounded-lg shadow-lg
                     bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900
                     transition-colors duration-200 group"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {event.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {formatDateTime(event.datetime, event.all_day)}
              </p>
            </div>
            <div className="ml-4 flex items-center text-gray-400 dark:text-gray-600">
              {/*<CalendarIcon className="h-4 w-4" />*/}
              {event.type}
            </div>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {event.name}
          </DialogTitle>
          <DialogDescription className="text-base text-gray-600 dark:text-gray-400">
            {event.type}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          {/* Date and Time */}
          <div className="flex items-start gap-3">
            <CalendarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {formatFullDate(event.datetime)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatDateTime(event.datetime, event.all_day)}
              </p>
            </div>
          </div>

          {/* Location */}
          {event.location && (
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-900 dark:text-gray-100">
                  {event.location}
                </p>
              </div>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function UpcomingEventsToday() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [loading, setLoading] = useState(true);

  useState(() => {
    getUpcomingEventsToday().then((data) => {
      setEvents(data || []);
      setLoading(false);
    });
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Today's Events
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Today's Events
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No events scheduled for today
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        Today's Events
      </h2>
      <div className="flex flex-col gap-2">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}

export function UpcomingEventsThisWeek() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [loading, setLoading] = useState(true);

  useState(() => {
    getUpcomingEventsThisWeek().then((data) => {
      setEvents(data || []);
      setLoading(false);
    });
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          This Week's Events
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          This Week's Events
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No events scheduled for this week
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 rounded-lg bg-white dark:bg-black shadow-lg">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        This Week's Events
      </h2>
      <div className="flex flex-col gap-2">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
