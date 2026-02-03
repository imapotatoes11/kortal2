import { useEffect } from 'react';

type KeyHandler = (event: KeyboardEvent) => void;

interface ShortcutConfig {
    key: string;
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    meta?: boolean;
    handler: KeyHandler;
    description?: string;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Don't trigger shortcuts when typing in input fields
            const target = event.target as HTMLElement;
            if (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
            ) {
                return;
            }

            for (const shortcut of shortcuts) {
                const keyMatches =
                    event.key.toLowerCase() === shortcut.key.toLowerCase();
                const ctrlMatches =
                    shortcut.ctrl === undefined ||
                    event.ctrlKey === shortcut.ctrl;
                const shiftMatches =
                    shortcut.shift === undefined ||
                    event.shiftKey === shortcut.shift;
                const altMatches =
                    shortcut.alt === undefined || event.altKey === shortcut.alt;
                const metaMatches =
                    shortcut.meta === undefined ||
                    event.metaKey === shortcut.meta;

                if (
                    keyMatches &&
                    ctrlMatches &&
                    shiftMatches &&
                    altMatches &&
                    metaMatches
                ) {
                    event.preventDefault();
                    shortcut.handler(event);
                    break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);
}

// Hook for keyboard navigation in lists
export function useListNavigation<T>(
    items: T[],
    onSelect: (item: T) => void,
    onClose?: () => void
) {
    useEffect(() => {
        let currentIndex = -1;

        const handleKeyDown = (event: KeyboardEvent) => {
            // Don't trigger when typing in input fields
            const target = event.target as HTMLElement;
            if (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
            ) {
                return;
            }

            switch (event.key) {
                case 'j':
                case 'ArrowDown':
                    event.preventDefault();
                    currentIndex = Math.min(currentIndex + 1, items.length - 1);
                    highlightItem(currentIndex);
                    break;
                case 'k':
                case 'ArrowUp':
                    event.preventDefault();
                    currentIndex = Math.max(currentIndex - 1, 0);
                    highlightItem(currentIndex);
                    break;
                case 'Enter':
                    event.preventDefault();
                    if (currentIndex >= 0 && currentIndex < items.length) {
                        onSelect(items[currentIndex]);
                    }
                    break;
                case 'Escape':
                    event.preventDefault();
                    onClose?.();
                    break;
            }
        };

        const highlightItem = (index: number) => {
            // Remove previous highlight
            document.querySelectorAll('[data-list-item]').forEach((el) => {
                el.classList.remove('ring-2', 'ring-blue-500');
            });

            // Add new highlight
            const item = document.querySelector(`[data-list-item="${index}"]`);
            if (item) {
                item.classList.add('ring-2', 'ring-blue-500');
                item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [items, onSelect, onClose]);
}
