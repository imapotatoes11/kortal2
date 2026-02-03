import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TextAnimate } from '@/components/magicui/text-animate';

const BLUR_BY = 'line'; // word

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
        case 'Financial Securities':
            return 'G12 Securities';
        case 'spare':
            return 'Spare';
        case 'Advanced Learning Strategies':
            return 'GLE';
        default:
            return name.length > 9 ? name.substring(0, 9) + '...' : name;
    }
};

export default function Shed({
    period,
    course,
    name,
    teacher,
    room,
    time1,
    time2,
    isBuffering = false,
    progress,
    disableUpdateAnimation = false,
}: {
    period: string;
    course: string;
    name: string;
    teacher: string;
    room: string;
    time1: string;
    time2: string;
    isBuffering?: boolean;
    /** Optional progress value between 0 and 1 */
    progress?: number;
    disableUpdateAnimation?: boolean;
}) {
    // For hover state
    const [isHovered, setIsHovered] = useState(false);
    const RenderText = ({ children }: { children: string }) =>
        disableUpdateAnimation ? (
            <>{children}</>
        ) : (
            <TextAnimate animation="blurInUp" by={BLUR_BY}>
                {children}
            </TextAnimate>
        );
    // Render a thin progress bar at the bottom if a valid progress value is provided.
    const renderProgressBar = () => {
        if (typeof progress !== 'number') return null;
        const clamped = Math.min(Math.max(progress, 0), 1);
        // return (
        //   <div className="mt-2 w-full h-1 bg-gray-200 rounded">
        //     <div
        //       className="h-full bg-indigo-500 rounded"
        //       style={{ width: `${clamped * 100}%` }}
        //     />
        //   </div>
        // );
        return (
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-200 rounded-b-lg">
                <div
                    className="h-full bg-black dark:bg-white rounded-s-lg transition-all duration-500 ease-in-out"
                    style={{ width: `${clamped * 100}%` }}
                />
            </div>
        );
    };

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
                className="transition-all w-full flex flex-row bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 px-6 rounded-lg gap-12 justify-between"
            >
                <div className="my-0.5 animate-pulse">
                    <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
                <div className="animate-pulse">
                    <div className="h-5 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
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
                className="relative w-full flex flex-row bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 px-6 rounded-lg gap-12 justify-between"
            >
                <div className="my-0.5">
                    <p>
                        <RenderText>NO SCHOOL</RenderText>
                    </p>
                    <p className="text-sm text-gray-500">
                        <RenderText>{`Reason: ${teacher}`}</RenderText>
                    </p>
                </div>
                {renderProgressBar()}
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: -50 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            whileHover={{ scale: 1.05 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`relative transition-all w-full flex flex-row border border-gray-200 dark:border-gray-800 ${isHovered ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'} p-4 px-6 rounded-lg gap-12 justify-between`}
        >
            <AnimatePresence mode="wait">
                {isHovered ? (
                    <motion.div
                        key="hover"
                        initial={{ opacity: 0, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(10px)' }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="w-full"
                    >
                        <div className="flex flex-col">
                            <p className="font-bold text-lg">
                                <RenderText>
                                    {`${name}` === 'undefined' ? 'N/A' : name}
                                </RenderText>
                            </p>
                            <div className="flex flex-row justify-between gap-2 items-center align-middle text-center">
                                <p className="font-mono">
                                    <RenderText>
                                        {`${course}`.toUpperCase()}
                                    </RenderText>
                                </p>
                                <p>
                                    <RenderText>
                                        {`${`${time1}` === 'undefined' ? '--:--' : time1} - ${`${time2}` === 'undefined' ? '--:--' : time2}`}
                                    </RenderText>
                                </p>
                            </div>
                            <div className="flex flex-row justify-between gap-2 items-center align-middle text-center">
                                <p className="text-md">
                                    <RenderText>
                                        {`${teacher}` === 'undefined'
                                            ? '-'
                                            : teacher}
                                    </RenderText>
                                </p>
                                <p className="text-sm text-gray-500">
                                    <RenderText>{`P${period} RM ${room}`}</RenderText>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="default"
                        initial={{
                            opacity: disableUpdateAnimation ? 1 : 0,
                            filter: disableUpdateAnimation
                                ? 'blur(0px)'
                                : 'blur(10px)',
                        }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(10px)' }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="w-full flex flex-row justify-between"
                    >
                        <div className="my-0.5">
                            <p>
                                <RenderText>
                                    {`${`${time1}` === 'undefined' ? '--:--' : time1} - ${`${time2}` === 'undefined' ? '--:--' : time2}`}
                                </RenderText>
                            </p>
                            <p className="text-sm text-gray-500">
                                <RenderText>{`P${period} RM ${room}`}</RenderText>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold font-mono text-lg">
                                <RenderText>
                                    {`${course}`.toUpperCase()}
                                </RenderText>
                            </p>
                            <p>
                                {/* <TextAnimate animation="blurInUp" by="word">
                                    {`${name}` === "undefined" ? "N/A" : (name.length > 9 ? name.substring(0, 9) + "..." : name)}
                                </TextAnimate> */}
                                <RenderText>{getShortName(name)}</RenderText>
                            </p>
                            <p className="text-md">
                                <RenderText>
                                    {`${teacher}` === 'undefined'
                                        ? '-'
                                        : teacher}
                                </RenderText>
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {renderProgressBar()}
        </motion.div>
    );
}
