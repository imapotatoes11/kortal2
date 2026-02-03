'use client';

import { useMemo } from 'react';
import DotGrid from '@/components/kui/dot-grid';

export default function LoggedOutDotGridBackground() {
    const numberOfArms = useMemo(() => Math.floor(Math.random() * 5 + 2), []);
    const config = useMemo(() => ({ arms: numberOfArms }), [numberOfArms]);

    return (
        <DotGrid
            activePatternId="spiralPulse"
            config={config}
            className="fixed inset-0"
        />
    );
}
