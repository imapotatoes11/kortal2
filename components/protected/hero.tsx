'use client'

import { useState, useEffect } from 'react';
import { getNextEvent } from '@/lib/trutils';
import { AnimatePresence, motion } from 'framer-motion';
import React from 'react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

const AnimatedCountdown = ({ hours, minutes, seconds }: {
    hours: number,
    minutes: number,
    seconds: number
}) => {
    return (
        <div className="flex flex-row gap-1">
            {hours > 0 ? (
                <>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={hours}
                            initial={{ opacity: 0, y: 10, scale: 0.75 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.75 }}
                            transition={{ duration: 0.2, type: 'ease' }}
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
                            transition={{ duration: 0.2, type: 'ease' }}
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
                            transition={{ duration: 0.2, type: 'ease' }}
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
                            transition={{ duration: 0.2, type: 'ease' }}
                        >
                            {seconds}s
                        </motion.span>
                    </AnimatePresence>
                </>
            )}
        </div>
    );
};

const AnimatedDateTime = ({ datetime, isAm }: { datetime: string, isAm: boolean }) => {
    if (!datetime) return null;
    const [month, day, year, timeStr] = datetime.split(' ');
    const [hours, minutes, seconds] = timeStr?.split(':') || ['00', '00', '00'];

    const dateSegments = [
        { value: month, key: 'month' },
        { value: day, key: 'day' },
        { value: year, key: 'year' }
    ];

    return (
        <div className="flex flex-row gap-0 text-2xl font-medium align-top">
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
            <span className="text-xs ml-1 mx-0">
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
            const formattedDateTime = now.toLocaleString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            }).replace(',', '').replaceAll('/', ' ').slice(0, -3);
            setCurrentDateTime(formattedDateTime);
            setIsAm(now.getHours() < 12);

            if (nextEvent?.datetime) {
                const eventTime = new Date(nextEvent.datetime).getTime();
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
            <div className="w-[350px]">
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
                    <div className="text-lg flex flex-row gap-1 justify-center items-center">
                        Next event: {parseEvent(nextEvent)}
                        in {timeRemainingToNextEvent ?
                            <AnimatedCountdown
                                hours={Math.floor(timeRemainingToNextEvent / (1000 * 60 * 60))}
                                minutes={Math.floor((timeRemainingToNextEvent % (1000 * 60 * 60)) / (1000 * 60))}
                                seconds={Math.floor((timeRemainingToNextEvent % (1000 * 60)) / 1000)}
                            />
                            : '...'
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}

const parseEvent = (event: any) => {
    return <div>
        <Dialog>
            <DialogTrigger>
                <motion.div
                    className="cursor-pointer px-1 py-0 border-gray-200 dark:border-gray-800 border-[1px] rounded-md hover:bg-gray-100 dark:hover:bg-gray-900"
                    whileHover={{ scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                >
                    {event?.name}
                </motion.div>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{event?.name}</DialogTitle>
                    <DialogDescription className="flex flex-col gap-2 justify-start align-left">
                        <p className="text-lg text-black dark:text-white">{new Date(event?.datetime).toLocaleString()}</p>
                        {event?.description}
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    </div>
}