'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

export type Message =
    | { success: string }
    | { error: string }
    | { message: string }
    | { deleted: string }
    | { updated: string };

export function FormMessage({ message }: { message: Message }) {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    const getMessageStyles = () => {
        if ('success' in message) {
            return {
                container:
                    'bg-green-50 dark:bg-green-950/20 border-green-500 text-green-800 dark:text-green-200',
                border: 'border-l-4',
            };
        }
        if ('error' in message) {
            return {
                container:
                    'bg-red-50 dark:bg-red-950/20 border-red-500 text-red-800 dark:text-red-200',
                border: 'border-l-4',
            };
        }
        if ('deleted' in message) {
            return {
                container:
                    'bg-red-50 dark:bg-red-950/20 border-red-500 text-red-800 dark:text-red-200',
                border: 'border-l-4',
            };
        }
        if ('updated' in message) {
            return {
                container:
                    'bg-blue-50 dark:bg-blue-950/20 border-blue-500 text-blue-800 dark:text-blue-200',
                border: 'border-l-4',
            };
        }
        return {
            container:
                'bg-gray-50 dark:bg-gray-950/20 border-gray-500 text-gray-800 dark:text-gray-200',
            border: 'border-l-4',
        };
    };

    const styles = getMessageStyles();

    const getMessageText = () => {
        if ('success' in message) return message.success;
        if ('error' in message) return message.error;
        if ('deleted' in message) return message.deleted;
        if ('updated' in message) return message.updated;
        if ('message' in message) return message.message;
        return '';
    };

    return (
        <div className="flex flex-col gap-2 w-full max-w-md text-sm">
            <div
                className={`${styles.container} ${styles.border} px-4 py-3 rounded-r relative flex items-center justify-between gap-3 shadow-sm`}
            >
                <span className="flex-1">{getMessageText()}</span>
                <button
                    onClick={() => setDismissed(true)}
                    className="flex-shrink-0 hover:opacity-70 transition-opacity"
                    aria-label="Dismiss message"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
