'use client';

import {
    createContext,
    useContext,
    useState,
    useCallback,
    useEffect,
    useRef,
    type ReactNode,
} from 'react';

interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
}

interface ToastContextValue {
    toast: (message: string, type?: Toast['type']) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
    return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextIdRef = useRef(0);
    const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

    useEffect(() => {
        const ids = timeoutIdsRef.current;
        return () => {
            ids.forEach(clearTimeout);
        };
    }, []);

    const toast = useCallback(
        (message: string, type: Toast['type'] = 'success') => {
            const id = ++nextIdRef.current;
            setToasts((prev) => [...prev, { id, message, type }]);
            const timeoutId = setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
                timeoutIdsRef.current.delete(timeoutId);
            }, 3000);
            timeoutIdsRef.current.add(timeoutId);
        },
        []
    );

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={[
                            'px-3 py-2 rounded-md text-sm font-medium border shadow-sm',
                            'animate-in fade-in slide-in-from-bottom-2 duration-200',
                            t.type === 'error'
                                ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                                : t.type === 'info'
                                  ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'
                                  : 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300',
                        ].join(' ')}
                    >
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
