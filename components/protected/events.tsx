"use client";

import { useState } from "react";
import { deleteEventAction, updateEventAction } from "@/app/actions";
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
import { Button } from "@/components/ui/button";
import { CalendarIcon, MapPin, Info } from "lucide-react";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const [open, setOpen] = useState(false);
  const [allDay, setAllDay] = useState(event.all_day);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const formatDateTime = (datetime: string, allDay: boolean) => {
    if (allDay) return "All Day";
    // Parse as local time by splitting the string and constructing Date manually
    const [datePart, timePart] = datetime.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    const date = new Date(year, month - 1, day, hour, minute);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatFullDate = (datetime: string) => {
    // Parse as local time by splitting the string
    const datePart = datetime.split("T")[0] || datetime.split(" ")[0];
    const [year, month, day] = datePart.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getDateValue = (datetime: string) => {
    if (!datetime) return "";
    const splitter = datetime.includes("T") ? "T" : " ";
    return datetime.split(splitter)[0];
  };

  const getTimeValue = (datetime: string) => {
    if (!datetime) return "";
    const splitter = datetime.includes("T") ? "T" : " ";
    const timePart = datetime.split(splitter)[1];
    if (!timePart) return "";
    return timePart.slice(0, 5);
  };

  // Return a short formatted date, e.g., "Dec 31"
  const formatShortDate = (datetime: string) => {
    if (!datetime) return "";
    const datePart = datetime.split("T")[0] || datetime.split(" ")[0];
    const [year, month, day] = datePart.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const dateValue = getDateValue(event.datetime);
  const timeValue = getTimeValue(event.datetime);

  return (
    <>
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
                  {formatShortDate(event.datetime)}{" "}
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
        <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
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
          <div className="">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl font-semibold">
                    Edit {event.name}
                  </DialogTitle>
                </DialogHeader>
                <form
                  action={updateEventAction}
                  method="post"
                  className="mt-3 flex flex-col gap-3"
                >
                  <input type="hidden" name="eventId" value={event.id} />
                  <div>
                    <label
                      htmlFor={`event-name-${event.id}`}
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Name
                    </label>
                    <input
                      id={`event-name-${event.id}`}
                      name="eventName"
                      type="text"
                      defaultValue={event.name}
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`event-type-${event.id}`}
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Type
                    </label>
                    <input
                      id={`event-type-${event.id}`}
                      name="eventType"
                      type="text"
                      defaultValue={event.type}
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`event-date-${event.id}`}
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Date
                    </label>
                    <input
                      id={`event-date-${event.id}`}
                      name="eventDate"
                      type="date"
                      defaultValue={dateValue}
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                    />
                  </div>
                  {!allDay && (
                    <div>
                      <label
                        htmlFor={`event-time-${event.id}`}
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Time
                      </label>
                      <input
                        id={`event-time-${event.id}`}
                        name="eventTime"
                        type="time"
                        defaultValue={timeValue}
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                      />
                    </div>
                  )}
                  <div>
                    <label className="inline-flex items-center text-sm text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        name="eventAllDay"
                        className="mr-2"
                        defaultChecked={allDay}
                        onChange={(e) => setAllDay(e.target.checked)}
                      />
                      All Day
                    </label>
                  </div>
                  <div>
                    <label
                      htmlFor={`event-location-${event.id}`}
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Location
                    </label>
                    <input
                      id={`event-location-${event.id}`}
                      name="eventLocation"
                      type="text"
                      defaultValue={event.location ?? ""}
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`event-description-${event.id}`}
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Description
                    </label>
                    <textarea
                      id={`event-description-${event.id}`}
                      name="eventDescription"
                      rows={3}
                      defaultValue={event.description ?? ""}
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100"
                    ></textarea>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" variant="outline">
                      Save changes
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            <div className="mt-3 flex flex-row justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(true)}
                className=""
              >
                Edit event
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmOpen(true)}
              >
                Delete event
              </Button>
            </div>
            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                  <DialogTitle>Confirm Delete</DialogTitle>
                  <DialogDescription>
                    Delete this event? This cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <form action={deleteEventAction} method="post">
                  <input type="hidden" name="eventId" value={event.id} />
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" variant="destructive">
                      Delete
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </DialogContent>
      </Dialog>
    </>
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
