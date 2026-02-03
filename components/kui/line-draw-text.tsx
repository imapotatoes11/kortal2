'use client';
import { motion } from 'framer-motion';

export default function LineDrawThenFillText({
    text,
    duration = 1,
    fontSize = 64,
}: {
    text: string;
    duration?: number;
    fontSize?: number;
}) {
    const fillDelay = duration;

    return (
        // <svg viewBox="0 0 600 120" className="w-full h-auto block">
        <svg viewBox="0 0 506 86" className="w-full h-auto block">
            {/* Stroke layer */}
            <motion.text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-mono"
                fontSize={fontSize}
                fill="transparent"
                stroke="currentColor"
                strokeWidth="0.75"
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={{
                    strokeDasharray: 1400,
                    strokeDashoffset: 1400,
                    opacity: 1,
                }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration, ease: 'easeInOut' }}
            >
                {text}
            </motion.text>

            {/* Filled layer (same coordinate space) */}
            <motion.text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-mono"
                fontSize={fontSize}
                fill="currentColor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                    duration: 0.6,
                    ease: 'easeOut',
                    delay: fillDelay - fillDelay * (2.25 / 3),
                }}
            >
                {text}
            </motion.text>
        </svg>
    );
}
