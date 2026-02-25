'use client';

import { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { RefreshCwIcon, ListIcon } from 'lucide-react';
import AnnouncementDetailDialog from '@/components/protected/announcement-detail-dialog';
import BrowseAnnouncementsDialog from '@/components/protected/browse-announcements-dialog';
import { useToast } from './toast-context';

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

function getBackendUrl() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (backendUrl) return backendUrl.replace(/\/$/, '');
    return 'https://kaleflake.vercel.app';
}

function formatDate(value?: string | null): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
}

export default function AnnouncementsWidget() {
    const { toast } = useToast();
    const [relevant, setRelevant] = useState<Announcement[]>([]);
    const [nonRelevant, setNonRelevant] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAll, setShowAll] = useState(false);
    const [selected, setSelected] = useState<Announcement | null>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [browseOpen, setBrowseOpen] = useState(false);

    const fetchAnnouncements = useCallback(async () => {
        const res = await fetch(`${getBackendUrl()}/api/announcements/get`, {
            cache: 'no-store',
            headers: { accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setRelevant(data.relevant || []);
        setNonRelevant(data.non_relevant || []);
    }, []);

    useEffect(() => {
        fetchAnnouncements()
            .catch(() => {
                setRelevant([]);
                setNonRelevant([]);
            })
            .finally(() => setLoading(false));
    }, [fetchAnnouncements]);

    async function handleRefresh() {
        setRefreshing(true);
        try {
            await fetchAnnouncements();
            toast('Announcements refreshed', 'info');
        } catch {
            toast('Failed to refresh', 'error');
        } finally {
            setRefreshing(false);
        }
    }

    function handleBrowseClick(ann: Announcement) {
        setSelected(ann);
        setDetailOpen(true);
    }

    const displayed = showAll ? [...relevant, ...nonRelevant] : relevant;

    return (
        <div className="rounded-md border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        Announcements
                    </span>
                    {!loading && relevant.length > 0 && (
                        <span className="text-xs font-mono tabular-nums text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
                            {relevant.length}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-0.5">
                    {nonRelevant.length > 0 && (
                        <button
                            onClick={() => setShowAll(!showAll)}
                            className="text-[11px] text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-150 px-1"
                        >
                            {showAll
                                ? 'Urgent'
                                : `All (${relevant.length + nonRelevant.length})`}
                        </button>
                    )}
                    <button
                        onClick={() => setBrowseOpen(true)}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150"
                        title="Browse all"
                    >
                        <ListIcon size={14} />
                    </button>
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors duration-150 disabled:opacity-50"
                        title="Refresh"
                    >
                        <RefreshCwIcon
                            size={14}
                            className={refreshing ? 'animate-spin' : ''}
                        />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse h-12 rounded bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            ) : displayed.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg mt-2">
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No announcements
                    </p>
                </div>
            ) : (
            <div className="relative">
                <div className="flex flex-col gap-1 max-h-[250px] overflow-y-auto pb-6">
                    {displayed.map((ann) => {
                        const isAdmin = ann.course === SCHOOL_ADMIN_LABEL;
                        return (
                            <button
                                key={ann.id}
                                onClick={() => {
                                    setSelected(ann);
                                    setDetailOpen(true);
                                }}
                                className="flex flex-col gap-0.5 rounded px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors duration-150 group w-full"
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate transition-colors duration-150">
                                        {ann.title}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-gray-400 dark:text-gray-500">
                                    <span className="font-mono tabular-nums">
                                        {formatDate(ann.published_at)}
                                    </span>
                                    <Badge
                                        variant={
                                            isAdmin ? 'outline' : 'secondary'
                                        }
                                        className={[
                                            'text-[10px] py-0 px-1.5 h-4',
                                            isAdmin
                                                ? 'border-blue-500/60 text-blue-600 dark:text-blue-300'
                                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                                        ].join(' ')}
                                    >
                                        {ann.course}
                                    </Badge>
                                </div>
                                {ann.ai_summary && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                                        {ann.ai_summary}
                                    </p>
                                )}
                            </button>
                        );
                    })}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-gray-950 to-transparent pointer-events-none" />
            </div>
            )}

            <AnnouncementDetailDialog
                announcement={selected}
                open={detailOpen}
                onOpenChange={setDetailOpen}
            />

            <BrowseAnnouncementsDialog
                open={browseOpen}
                onOpenChange={setBrowseOpen}
                onAnnouncementClick={handleBrowseClick}
            />
        </div>
    );
}
