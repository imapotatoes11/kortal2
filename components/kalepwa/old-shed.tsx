'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TextAnimate } from '@/components/magicui/text-animate';

const animationBy = 'word'; // word

const getShortName = (name: string) => {
    switch (name) {
        case 'undefined':
            return '--';
        case 'Keyboard Music':
            return 'G11 Keyboard';
        case 'Mathematics of Data Management':
            return 'G12 Data';
        case 'Calculus and Vectors':
            return 'G12 Calc';
        case 'Computer and Information Science':
            return 'G12 CS';
        default:
            return name.length > 9 ? name.substring(0, 9) + '...' : name;
    }
};

export default function OldShed({
    period,
    course,
    name,
    teacher,
    room,
    time1,
    time2,
    isBuffering = false,
}: {
    period: string;
    course: string;
    name: string;
    teacher: string;
    room: string;
    time1: string;
    time2: string;
    isBuffering?: boolean;
}) {
    // For hover state
    const [isHovered, setIsHovered] = useState(false);

    if (isBuffering) {
        // return (
        //     <motion.div
        //         initial={{ opacity: 0, y: 50, scale: 0.75 }}
        //         animate={{ opacity: 1, scale: 1, y: 0 }}
        //         exit={{ opacity: 0, scale: 0.75, y: -50 }}
        //         transition={{ duration: 0.5, type: "spring", bounce: 0.25 }}
        //         className="w-full flex flex-row bg-white dark:bg-black p-4 px-6 rounded-lg gap-12 shadow-md justify-between"
        //     >
        //         <div className="my-0.5 animate-pulse">
        //             <div className="h-4 w-40 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
        //             <div className="h-3 w-32 bg-gray-300 dark:bg-gray-700 rounded"></div>
        //         </div>
        //         <div className="animate-pulse">
        //             <div className="h-5 w-24 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
        //             <div className="h-4 w-28 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
        //             <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
        //         </div>
        //     </motion.div>
        // );
        return (
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.75, y: -50 }}
                transition={{ duration: 0.5, type: 'spring', bounce: 0.25 }}
                className="transition-colors transition-shadow w-full flex flex-row bg-[#fcfcfc] dark:bg-neutral-900 p-4 px-6 rounded-lg gap-12 shadow-md justify-between"
            >
                <div className="my-0.5 animate-pulse">
                    <div className="h-4 w-40 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 w-32 bg-gray-300 dark:bg-gray-700 rounded"></div>
                </div>
                <div className="animate-pulse">
                    <div className="h-5 w-24 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 w-28 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                </div>
            </motion.div>
        );
    }

    if (name === 'NO SCHOOL') {
        return (
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.75, y: -50 }}
                transition={{ duration: 0.5, type: 'spring', bounce: 0.25 }}
                className="w-full flex flex-row bg-[#fcfcfc] dark:bg-neutral-900 p-4 px-6 rounded-lg gap-12 shadow-md justify-between"
            >
                <div className="my-0.5">
                    <p>
                        <TextAnimate animation="blurInUp" by={animationBy} once>
                            NO SCHOOL
                        </TextAnimate>
                    </p>
                    <p className="text-sm text-gray-500">
                        <TextAnimate animation="blurInUp" by={animationBy} once>
                            {`Reason: ${teacher}`}
                        </TextAnimate>
                    </p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: -50 }}
            transition={{ duration: 0.5, type: 'spring', bounce: 0.25 }}
            whileHover={{ scale: 1.05 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`transition-colors transition-shadow w-full flex flex-row ${isHovered ? 'bg-white shadow-lg dark:bg-[#040404]' : 'bg-[#fcfcfc] shadow-md dark:bg-neutral-900'} p-4 px-6 rounded-lg gap-12 justify-between`}
        >
            <AnimatePresence mode="wait">
                {isHovered ? (
                    <motion.div
                        key="hover"
                        initial={{ opacity: 0, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(10px)' }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="w-full"
                    >
                        <div className="flex flex-col">
                            <p className="font-bold text-lg">
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {`${name}` === 'undefined' ? 'N/A' : name}
                                </TextAnimate>
                            </p>
                            <div className="flex flex-row justify-between gap-2 items-center align-middle text-center">
                                <p className="font-mono">
                                    <TextAnimate
                                        animation="blurInUp"
                                        by={animationBy}
                                        once
                                    >
                                        {`${course}`.toUpperCase()}
                                    </TextAnimate>
                                </p>
                                <p>
                                    <TextAnimate
                                        animation="blurInUp"
                                        by={animationBy}
                                        once
                                    >
                                        {`${`${time1}` === 'undefined' ? '--:--' : time1} - ${`${time2}` === 'undefined' ? '--:--' : time2}`}
                                    </TextAnimate>
                                </p>
                            </div>
                            <div className="flex flex-row justify-between gap-2 items-center align-middle text-center">
                                <p className="text-md">
                                    <TextAnimate
                                        animation="blurInUp"
                                        by={animationBy}
                                        once
                                    >
                                        {`${teacher}` === 'undefined'
                                            ? '-'
                                            : teacher}
                                    </TextAnimate>
                                </p>
                                <p className="text-sm text-gray-500">
                                    <TextAnimate
                                        animation="blurInUp"
                                        by={animationBy}
                                        once
                                    >
                                        {`P${period} RM ${room}`}
                                    </TextAnimate>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="default"
                        initial={{ opacity: 0, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(10px)' }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="w-full flex flex-row justify-between"
                    >
                        <div className="my-0.5">
                            <p>
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {`${`${time1}` === 'undefined' ? '--:--' : time1} - ${`${time2}` === 'undefined' ? '--:--' : time2}`}
                                </TextAnimate>
                            </p>
                            <p className="text-sm text-gray-500">
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {`P${period} RM ${room}`}
                                </TextAnimate>
                            </p>
                        </div>
                        <div>
                            <p className="font-bold font-mono text-lg">
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {`${course}`.toUpperCase()}
                                </TextAnimate>
                            </p>
                            <p>
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {getShortName(name)}
                                </TextAnimate>
                            </p>
                            <p className="text-md">
                                <TextAnimate
                                    animation="blurInUp"
                                    by={animationBy}
                                    once
                                >
                                    {`${teacher}` === 'undefined'
                                        ? '-'
                                        : teacher}
                                </TextAnimate>
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
