'use client';

import { useState, useEffect } from 'react';
import { getNextEvent, Event } from '@/lib/trutils';
import { AnimatePresence, motion } from 'framer-motion';
import React from 'react';

import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { EventDetailsModal } from './event-details-modal';
import CurrentPeriod from '../kalepwa/current-period';
import NextPeriod from '../kalepwa/next-period';

const AnimatedCountdown = ({
    hours,
    minutes,
    seconds,
}: {
    hours: number;
    minutes: number;
    seconds: number;
}) => {
    return (
        <div className="flex flex-row gap-1.5">
            {hours > 0 ? (
                <>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={hours}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{
                                duration: 0.2,
                                type: 'tween',
                                ease: 'easeOut',
                            }}
                        >
                            {hours}h
                        </motion.span>
                    </AnimatePresence>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={minutes}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{
                                duration: 0.2,
                                type: 'tween',
                                ease: 'easeOut',
                            }}
                        >
                            {minutes}m
                        </motion.span>
                    </AnimatePresence>
                </>
            ) : (
                <>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={minutes}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{
                                duration: 0.2,
                                type: 'tween',
                                ease: 'easeOut',
                            }}
                        >
                            {minutes}m
                        </motion.span>
                    </AnimatePresence>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={seconds}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{
                                duration: 0.2,
                                type: 'tween',
                                ease: 'easeOut',
                            }}
                        >
                            {seconds}s
                        </motion.span>
                    </AnimatePresence>
                </>
            )}
        </div>
    );
};

const AnimatedDateTime = ({
    datetime,
    isAm,
}: {
    datetime: string;
    isAm: boolean;
}) => {
    if (!datetime) return null;
    const [month, day, year, timeStr] = datetime.split(' ');
    const [hours, minutes, seconds] = timeStr?.split(':') || ['00', '00', '00'];

    const dateSegments = [
        { value: month, key: 'month' },
        { value: day, key: 'day' },
        { value: year, key: 'year' },
    ];

    return (
        <div className="flex flex-row text-2xl font-medium align-top">
            {/* Date segments - existing code */}
            {dateSegments.map((segment, index) => (
                <React.Fragment key={segment.key}>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={`${segment.key}-${segment.value}`}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{ duration: 0.2 }}
                        >
                            {segment.value}
                        </motion.span>
                    </AnimatePresence>
                    <span className="mx-1"></span>
                </React.Fragment>
            ))}

            {/* Time segments */}
            <div className="flex flex-row">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={`hours-${hours}`}
                        initial={{ opacity: 0, y: 10, scale: 0.75 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.75 }}
                        transition={{ duration: 0.2 }}
                    >
                        {hours}
                    </motion.span>
                </AnimatePresence>
                <span>:</span>
                <AnimatePresence mode="wait">
                    <motion.span
                        key={`minutes-${minutes}`}
                        initial={{ opacity: 0, y: 10, scale: 0.75 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.75 }}
                        transition={{ duration: 0.2 }}
                    >
                        {minutes}
                    </motion.span>
                </AnimatePresence>
                <span>:</span>
                <AnimatePresence mode="wait">
                    <motion.span
                        key={`seconds-${seconds}`}
                        initial={{ opacity: 0, y: 10, scale: 0.75 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.75 }}
                        transition={{ duration: 0.2 }}
                    >
                        {seconds}
                    </motion.span>
                </AnimatePresence>
            </div>

            {/* AM/PM indicator */}
            <span className="text-xs ml-1">
                <AnimatePresence mode="wait">
                    <motion.span
                        // key={isAm}
                        initial={{ opacity: 0, y: 10, scale: 0.75 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.75 }}
                        transition={{ duration: 0.2 }}
                    >
                        {isAm ? 'a' : 'p'}
                    </motion.span>
                </AnimatePresence>
            </span>
        </div>
    );
};

export default function Hero() {
    const [currentDateTime, setCurrentDateTime] = useState('');
    const [isAm, setIsAm] = useState(new Date().getHours() < 12);

    const [nextEvent, setNextEvent] = useState<any>(null);
    const [timeRemainingToNextEvent, setTimeRemainingToNextEvent] = useState(0);

    useEffect(() => {
        const fetchNextEvent = async () => {
            const event = await getNextEvent();
            setNextEvent(event);
            // setTimeRemainingToNextEvent(event.datetime - new Date().getTime());
        };

        fetchNextEvent();
    }, []);

    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();
            const formattedDateTime = now
                .toLocaleString('en-US', {
                    month: '2-digit',
                    day: '2-digit',
                    year: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                })
                .replace(',', '')
                .replaceAll('/', ' ')
                .slice(0, -3);
            setCurrentDateTime(formattedDateTime);
            setIsAm(now.getHours() < 12);

            if (nextEvent?.datetime) {
                // Parse as local time by splitting the string and constructing Date manually
                const datetime = nextEvent.datetime;
                const [datePart, timePart] = datetime.split('T');
                const [year, month, day] = datePart.split('-').map(Number);
                const [hour, minute] = (timePart || '00:00')
                    .split(':')
                    .map(Number);
                const eventTime = new Date(
                    year,
                    month - 1,
                    day,
                    hour,
                    minute
                ).getTime();
                const timeDiff = eventTime - now.getTime();
                setTimeRemainingToNextEvent(timeDiff > 0 ? timeDiff : 0);
                // console.log(typeof timeDiff);
                // console.log(timeDiff);
            } else {
                setTimeRemainingToNextEvent(0);
            }
        };

        updateDateTime();
        const timer = setInterval(updateDateTime, 1000);

        return () => clearInterval(timer);
    }, [nextEvent]);

    return (
        <div className="w-full flex items-center justify-center">
            <div className="min-w-[350px]">
                <div className="pt-6 flex flex-col items-center gap-4">
                    {/* {currentDateTime} */}
                    {/* <div className="flex flex-row gap-0 text-lg align-top">{currentDateTime}<span className="text-xs">{isAm ? 'a' : 'p'}</span></div> */}
                    <AnimatedDateTime datetime={currentDateTime} isAm={isAm} />
                    {/* <div className="text-lg flex flex-row gap-1 justify-center items-center">
                        Next event: {parseEvent(nextEvent)}
                        in {timeRemainingToNextEvent ?
                            `${Math.floor(timeRemainingToNextEvent / (1000 * 60 * 60))}h ${Math.floor((timeRemainingToNextEvent % (1000 * 60 * 60)) / (1000 * 60))}m ${Math.floor((timeRemainingToNextEvent % (1000 * 60)) / 1000)}s`
                            : '...'
                        }
                    </div> */}
                    {!!timeRemainingToNextEvent && (
                        <div className="text-sm text-gray-600 dark:text-gray-400 flex flex-row gap-1.5 justify-center items-center">
                            Next event: <ParseEvent event={nextEvent} />
                            in{' '}
                            {timeRemainingToNextEvent ? (
                                <AnimatedCountdown
                                    hours={Math.floor(
                                        timeRemainingToNextEvent /
                                            (1000 * 60 * 60)
                                    )}
                                    minutes={Math.floor(
                                        (timeRemainingToNextEvent %
                                            (1000 * 60 * 60)) /
                                            (1000 * 60)
                                    )}
                                    seconds={Math.floor(
                                        (timeRemainingToNextEvent %
                                            (1000 * 60)) /
                                            1000
                                    )}
                                />
                            ) : (
                                '...'
                            )}
                        </div>
                    )}
                    <div className="flex flex-row gap-4 mt-4 flex-wrap justify-center p-6 bg-white dark:bg-black shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg">
                        <CurrentPeriod special />
                        <NextPeriod special />
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper function to parse datetime as local time
const formatEventDateTime = (datetime: string) => {
    if (!datetime) return '';
    const [datePart, timePart] = datetime.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = (timePart || '00:00').split(':').map(Number);
    const date = new Date(year, month - 1, day, hour, minute);
    return date.toLocaleString();
};

const ParseEvent = ({ event }: { event: Event | null }) => {
    const [open, setOpen] = useState(false);

    if (!event) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <motion.button
                    className="cursor-pointer px-2 py-1 border border-gray-200 dark:border-gray-800 rounded-md hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors duration-150 text-sm font-medium"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    aria-label={`View details for ${event.name}`}
                >
                    {event.name}
                </motion.button>
            </DialogTrigger>
            <EventDetailsModal
                event={event}
                open={open}
                onOpenChange={setOpen}
                showActions={true}
            />
        </Dialog>
    );
};
