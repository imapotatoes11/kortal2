'use client';

import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

// --- Types & Props ---
interface CrosshairProps {
    /** Speed of one half-cycle (draw or undraw) in seconds */
    speed?: number;
    /** Tailwind size class for the container (e.g. 'w-24 h-24') */
    sizeClass?: string;
    /** Length of the line segments (0-100 relative to center) */
    segmentLength?: number;
    /** Thickness of the lines */
    strokeWidth?: number;
    /** Optional color override (hex/rgba/tailwind class). If null, uses system theme. */
    color?: string;
    /** Minimum delay between cycles in ms */
    minDelay?: number;
    /** Maximum delay between cycles in ms */
    maxDelay?: number;
}

interface CrosshairSystemProps extends CrosshairProps {
    count?: number;
}

// --- Individual Crosshair Component ---
const Crosshair = ({
    speed = 0.5,
    sizeClass = 'w-24 h-24',
    segmentLength = 35,
    strokeWidth = 4,
    color,
    minDelay = 200,
    maxDelay = 1000,
}: CrosshairProps) => {
    const controls = useAnimation();
    const divControls = useAnimation();
    const [layout, setLayout] = useState<{
        top: string;
        left: string;
        rotate: number;
    } | null>(null);

    useEffect(() => {
        let isMounted = true;

        const runSequence = async () => {
            // Small random startup delay to desynchronize multiple instances
            await new Promise((resolve) =>
                setTimeout(resolve, Math.random() * 1000)
            );

            while (isMounted) {
                // 1. Randomize Position & Rotation
                // Keep within 10-90% to avoid clipping on edges
                const top = Math.random() * 80 + 10;
                const left = Math.random() * 80 + 10;
                const rotate = Math.random() * 360;

                setLayout({
                    top: `${top}%`,
                    left: `${left}%`,
                    rotate: rotate,
                });

                // 2. Reset State
                divControls.set({ opacity: 1 });
                controls.set({
                    pathLength: 0,
                    pathOffset: 0,
                });

                // 3. Draw Phase (Center -> Out)
                await controls.start({
                    pathLength: 1,
                    pathOffset: 0,
                    transition: { duration: speed, ease: 'easeIn' },
                });

                // 4. Un-draw Phase (Center -> Out)
                await controls.start({
                    pathLength: 1,
                    pathOffset: 1,
                    transition: { duration: speed, ease: 'easeOut' },
                });

                // 5. Random pause before next cycle
                divControls.set({ opacity: 0 });
                const randomDelay =
                    minDelay + Math.random() * (maxDelay - minDelay);
                await new Promise((resolve) =>
                    setTimeout(resolve, randomDelay)
                );
            }
        };

        runSequence();

        return () => {
            isMounted = false;
        };
    }, [controls, speed, minDelay, maxDelay]);

    if (!layout) return null;

    // Determine color class or style
    const strokeClass = color ? '' : 'stroke-black dark:stroke-white';
    const styleColor = color ? { stroke: color } : {};

    return (
        <motion.div
            className={`absolute ${sizeClass} pointer-events-none origin-center`}
            initial={{ opacity: 0 }}
            animate={divControls}
            style={{
                top: layout.top,
                left: layout.left,
                rotate: layout.rotate,
                x: '-50%',
                y: '-50%',
            }}
        >
            <svg
                className={`h-full w-full ${strokeClass}`}
                style={styleColor}
                viewBox="-100 -100 200 200"
                fill="none"
                strokeWidth={strokeWidth}
                strokeLinecap="square"
            >
                {/* Top */}
                <motion.path
                    d={`M 0 0 L 0 -${segmentLength}`}
                    animate={controls}
                />
                {/* Right */}
                <motion.path
                    d={`M 0 0 L ${segmentLength} 0`}
                    animate={controls}
                />
                {/* Bottom */}
                <motion.path
                    d={`M 0 0 L 0 ${segmentLength}`}
                    animate={controls}
                />
                {/* Left */}
                <motion.path
                    d={`M 0 0 L -${segmentLength} 0`}
                    animate={controls}
                />
            </svg>
        </motion.div>
    );
};

// --- Container Component ---
export default function CrosshairSystem({
    count = 5,
    ...props // Pass through all other CrosshairProps
}: CrosshairSystemProps) {
    const items = Array.from({ length: count }, (_, i) => i);

    return (
        <div className="absolute -z-10 inset-10 overflow-hidden transition-colors duration-300">
            {items.map((id) => (
                <Crosshair key={id} {...props} />
            ))}

            {/* Informational Overlay */}
            {/*<div className="absolute bottom-8 left-0 w-full text-center text-gray-400 opacity-50 text-sm pointer-events-none font-mono">
                System: {count} Crosshairs | Width: {props.strokeWidth ?? 4}px |
                Length: {props.segmentLength ?? 35}
            </div>*/}
        </div>
    );
}
