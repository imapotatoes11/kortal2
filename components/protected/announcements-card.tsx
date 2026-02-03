'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AnnouncementsRefreshButton from '@/components/protected/announcements-refresh-button';
import AnnouncementDetailDialog from '@/components/protected/announcement-detail-dialog';
import BrowseAnnouncementsDialog from '@/components/protected/browse-announcements-dialog';
import { ChevronDown, ChevronUp, Archive, RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';

interface Announcement {
    id: string;
    course: string;
    title: string;
    link: string;
    content?: string | null;
    published_at?: string | null;
    is_relevant?: boolean;
    ai_summary?: string | null;
}

const SCHOOL_ADMIN_LABEL = 'School Admin';

function formatDate(value?: string | null) {
    if (!value) return 'Unknown date';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Unknown date';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
}

function getBackendUrl() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (backendUrl) {
        return backendUrl.replace(/\/$/, '');
    }
    // return "http://localhost:5000";
    return 'https://kaleflake.vercel.app';
}

export default function AnnouncementsCard() {
    const [relevantAnnouncements, setRelevantAnnouncements] = useState<
        Announcement[]
    >([]);
    const [nonRelevantAnnouncements, setNonRelevantAnnouncements] = useState<
        Announcement[]
    >([]);
    const [showNonRelevant, setShowNonRelevant] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] =
        useState<Announcement | null>(null);
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [browseDialogOpen, setBrowseDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const response = await fetch(
                `${getBackendUrl()}/api/announcements/get`,
                {
                    cache: 'no-store',
                    headers: {
                        accept: 'application/json',
                    },
                }
            );
            if (!response.ok) {
                throw new Error('Failed to fetch');
            }
            const data = await response.json();
            setRelevantAnnouncements(data.relevant || []);
            setNonRelevantAnnouncements(data.non_relevant || []);
        } catch (error) {
            console.error('Failed to load announcements:', error);
            setRelevantAnnouncements([]);
            setNonRelevantAnnouncements([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const handleAnnouncementClick = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement);
        setDetailDialogOpen(true);
    };

    // Pull-to-refresh
    const pullToRefresh = usePullToRefresh({
        onRefresh: fetchAnnouncements,
        threshold: 80,
    });

    // Keyboard shortcuts
    useKeyboardShortcuts([
        {
            key: 'r',
            handler: fetchAnnouncements,
            description: 'Refresh announcements',
        },
        {
            key: 'b',
            handler: () => setBrowseDialogOpen(true),
            description: 'Browse all announcements',
        },
        {
            key: 'n',
            handler: () => setShowNonRelevant(!showNonRelevant),
            description: 'Toggle non-relevant announcements',
        },
    ]);

    const renderAnnouncement = (
        announcement: Announcement,
        isNonRelevant = false
    ) => {
        const isSchoolAdmin = announcement.course === SCHOOL_ADMIN_LABEL;
        return (
            <button
                key={announcement.id}
                onClick={() => handleAnnouncementClick(announcement)}
                className={cn(
                    'w-full text-left group flex flex-col gap-1 rounded-lg border border-transparent p-3 transition-colors hover:border-gray-200 hover:bg-gray-50 dark:hover:border-gray-800 dark:hover:bg-gray-900',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                    isNonRelevant && 'opacity-75'
                )}
                role="listitem"
                aria-label={`${announcement.title} from ${announcement.course}, published ${formatDate(announcement.published_at)}`}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {announcement.title}
                    </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span
                        aria-label={`Published on ${formatDate(announcement.published_at)}`}
                    >
                        {formatDate(announcement.published_at)}
                    </span>
                    <span aria-hidden="true">•</span>
                    <Badge
                        variant={isSchoolAdmin ? 'outline' : 'secondary'}
                        className={cn(
                            'text-xs',
                            isSchoolAdmin
                                ? 'border-blue-500/60 text-blue-600 dark:text-blue-300'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        )}
                        aria-label={`Course: ${announcement.course}`}
                    >
                        {announcement.course}
                    </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                    {announcement.ai_summary || 'No summary available.'}
                </p>
            </button>
        );
    };

    return (
        <>
            {/* Pull-to-refresh indicator */}
            {pullToRefresh.isPulling && (
                <div
                    className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center pointer-events-none"
                    style={{
                        transform: `translateY(${Math.min(pullToRefresh.pullDistance, 100)}px)`,
                        transition: pullToRefresh.isRefreshing
                            ? 'transform 0.3s ease'
                            : 'none',
                    }}
                    aria-live="polite"
                    aria-label={
                        pullToRefresh.shouldTrigger
                            ? 'Release to refresh'
                            : 'Pull down to refresh'
                    }
                >
                    <div className="bg-white dark:bg-gray-900 rounded-full p-3 shadow-lg">
                        <RefreshCw
                            className={cn(
                                'h-5 w-5 text-blue-500',
                                pullToRefresh.shouldTrigger && 'animate-spin'
                            )}
                            aria-hidden="true"
                        />
                    </div>
                </div>
            )}

            <Card
                className="w-full shadow-md bg-white dark:bg-black border border-gray-200 dark:border-gray-800"
                role="region"
                aria-label="Announcements"
            >
                <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4">
                    <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Announcements
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setBrowseDialogOpen(true)}
                            className="flex items-center gap-1 focus:ring-2 focus:ring-blue-500"
                            aria-label="Browse all announcements (keyboard shortcut: B)"
                        >
                            <Archive className="h-4 w-4" aria-hidden="true" />
                            <span className="max-sm:hidden">Browse All</span>
                        </Button>
                        <AnnouncementsRefreshButton
                            onRefresh={fetchAnnouncements}
                        />
                    </div>
                </CardHeader>
                <CardContent className="pt-0 px-6 pb-6">
                    {loading ? (
                        <div
                            className="flex items-center justify-center py-4"
                            role="status"
                            aria-live="polite"
                        >
                            <RefreshCw
                                className="h-4 w-4 mr-2 animate-spin"
                                aria-hidden="true"
                            />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Loading announcements...
                            </span>
                        </div>
                    ) : (
                        <>
                            {relevantAnnouncements.length === 0 &&
                            nonRelevantAnnouncements.length === 0 ? (
                                <p
                                    className="text-sm text-gray-500 dark:text-gray-400"
                                    role="status"
                                >
                                    No announcements available.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {/* Relevant/Urgent Announcements */}
                                    {relevantAnnouncements.length > 0 && (
                                        <div
                                            className="space-y-2"
                                            role="region"
                                            aria-label="Urgent announcements"
                                        >
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                Urgent Updates
                                            </h4>
                                            <div
                                                className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-2"
                                                role="list"
                                            >
                                                {relevantAnnouncements.map(
                                                    (announcement) =>
                                                        renderAnnouncement(
                                                            announcement
                                                        )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Non-Relevant Announcements (Collapsible) */}
                                    {nonRelevantAnnouncements.length > 0 && (
                                        <div
                                            className="space-y-2"
                                            role="region"
                                            aria-label="Other announcements"
                                        >
                                            <button
                                                onClick={() =>
                                                    setShowNonRelevant(
                                                        !showNonRelevant
                                                    )
                                                }
                                                className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
                                                aria-expanded={showNonRelevant}
                                                aria-controls="non-relevant-announcements"
                                                aria-label={`${showNonRelevant ? 'Hide' : 'Show'} other announcements (${nonRelevantAnnouncements.length}) - keyboard shortcut: N`}
                                            >
                                                <span>
                                                    Other Announcements (
                                                    {
                                                        nonRelevantAnnouncements.length
                                                    }
                                                    )
                                                </span>
                                                {showNonRelevant ? (
                                                    <ChevronUp
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <ChevronDown
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </button>
                                            {showNonRelevant && (
                                                <div
                                                    id="non-relevant-announcements"
                                                    className="flex flex-col gap-2 max-h-[200px] overflow-y-auto pr-2"
                                                    role="list"
                                                >
                                                    {nonRelevantAnnouncements.map(
                                                        (announcement) =>
                                                            renderAnnouncement(
                                                                announcement,
                                                                true
                                                            )
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Keyboard shortcuts hint */}
                                    <div
                                        className="text-xs text-gray-500 dark:text-gray-400 text-center pt-2 border-t border-gray-200 dark:border-gray-800"
                                        role="note"
                                    >
                                        <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs">
                                            R
                                        </kbd>{' '}
                                        to refresh
                                        {' • '}
                                        <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs">
                                            B
                                        </kbd>{' '}
                                        to browse
                                        {' • '}
                                        <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs">
                                            N
                                        </kbd>{' '}
                                        to toggle other
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            <AnnouncementDetailDialog
                announcement={selectedAnnouncement}
                open={detailDialogOpen}
                onOpenChange={setDetailDialogOpen}
            />

            <BrowseAnnouncementsDialog
                open={browseDialogOpen}
                onOpenChange={setBrowseDialogOpen}
                onAnnouncementClick={handleAnnouncementClick}
            />
        </>
    );
}
