'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface AnnouncementsRefreshButtonProps {
    onRefresh?: () => Promise<void> | void;
}

export default function AnnouncementsRefreshButton({
    onRefresh,
}: AnnouncementsRefreshButtonProps) {
    const [isPending, setIsPending] = useState(false);

    const handleRefresh = async () => {
        setIsPending(true);
        try {
            if (onRefresh) {
                await onRefresh();
            }
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isPending}
            aria-live="polite"
        >
            {isPending ? 'Refreshing...' : 'Refresh'}
        </Button>
    );
}
