'use client';
import { motion } from 'framer-motion';

export default function Pulse() {
    return (
        <div>
            <motion.div
                initial={{ scale: 0.75, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{
                    duration: 2,
                    ease: 'easeOut',
                    repeat: Infinity,
                    repeatType: 'reverse',
                }}
                className={'w-fit h-fit flex items-center justify-center'}
            >
                <span
                    className={
                        'w-4 h-4 absolute bg-black dark:bg-white rounded-full'
                    }
                />
            </motion.div>
            <div className="w-fit h-fit flex items-center justify-center">
                <span
                    className={
                        'w-4 h-4 absolute bg-black dark:bg-white rounded-full'
                    }
                />
            </div>
        </div>
    );
}
