'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FormMessage, Message } from '@/components/form-message';

export default function MessageHandler({ message }: { message: Message }) {
    const router = useRouter();

    useEffect(() => {
        // Clear the query parameters from the URL
        setTimeout(() => router.replace(window.location.pathname), 5000);
        // router.replace(window.location.pathname);
    }, [router]);

    return (
        <div className="w-full flex justify-center">
            <FormMessage message={message} />
        </div>
    );
}
