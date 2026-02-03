'use client';

import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ExternalLink } from 'lucide-react';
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

interface AnnouncementDetailDialogProps {
    announcement: Announcement | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const SCHOOL_ADMIN_LABEL = 'School Admin';

function formatDate(value?: string | null) {
    if (!value) return 'Unknown date';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Unknown date';
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function AnnouncementDetailDialog({
    announcement,
    open,
    onOpenChange,
}: AnnouncementDetailDialogProps) {
    const isSchoolAdmin = announcement?.course === SCHOOL_ADMIN_LABEL;

    // Keyboard shortcuts
    useKeyboardShortcuts([
        {
            key: 'Escape',
            handler: () => onOpenChange(false),
            description: 'Close dialog',
        },
        {
            key: 'o',
            handler: () => {
                if (announcement?.link) {
                    window.open(announcement.link, '_blank');
                }
            },
            description: 'Open original announcement',
        },
    ]);

    // Haptic feedback on open/close
    useEffect(() => {
        if (open && 'vibrate' in navigator) {
            navigator.vibrate(5);
        }
    }, [open]);

    if (!announcement) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    'max-w-2xl max-h-[80vh] overflow-y-auto',
                    // Bottom sheet on mobile
                    'sm:max-w-2xl sm:rounded-lg',
                    'max-sm:fixed max-sm:bottom-0 max-sm:left-0 max-sm:right-0 max-sm:top-auto',
                    'max-sm:max-h-[90vh] max-sm:rounded-t-2xl max-sm:rounded-b-none',
                    'max-sm:translate-y-0 max-sm:slide-in-from-bottom',
                    'max-sm:data-[state=closed]:slide-out-to-bottom'
                )}
                aria-describedby="announcement-description"
            >
                <DialogHeader>
                    <DialogTitle
                        className="text-xl font-bold pr-8"
                        id="announcement-title"
                    >
                        {announcement.title}
                    </DialogTitle>
                    <DialogDescription
                        className="flex flex-wrap items-center gap-2 pt-2"
                        id="announcement-description"
                    >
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
                        <span
                            className="text-xs text-gray-500 dark:text-gray-400"
                            aria-label={`Published: ${formatDate(announcement.published_at)}`}
                        >
                            {formatDate(announcement.published_at)}
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <div
                    className="space-y-4 pt-4"
                    role="article"
                    aria-labelledby="announcement-title"
                >
                    {announcement.ai_summary && (
                        <div
                            className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-4 border border-blue-200 dark:border-blue-800"
                            role="region"
                            aria-label="AI-generated summary"
                        >
                            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                                Summary
                            </h4>
                            <p className="text-sm text-blue-800 dark:text-blue-200">
                                {announcement.ai_summary}
                            </p>
                        </div>
                    )}

                    {announcement.content && (
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Full Content
                            </h4>
                            <div
                                className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap"
                                role="region"
                                aria-label="Full announcement content"
                            >
                                {announcement.content}
                            </div>
                        </div>
                    )}

                    <Button
                        asChild
                        className="w-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        variant="default"
                        aria-label="Open original announcement in new tab (keyboard shortcut: O)"
                    >
                        <a
                            href={announcement.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2"
                        >
                            View Original Announcement
                            <ExternalLink
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </a>
                    </Button>

                    <div
                        className="text-xs text-gray-500 dark:text-gray-400 text-center pt-2"
                        role="note"
                    >
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                            Esc
                        </kbd>{' '}
                        to close
                        {' • '}
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                            O
                        </kbd>{' '}
                        to open link
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
