'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function DevelopmentRedirect({
    redirect = '/protected/test',
    text = 'Test',
    variant = 'default',
}: {
    redirect?: string;
    text?: string;
    variant?:
        | 'default'
        | 'destructive'
        | 'outline'
        | 'secondary'
        | 'ghost'
        | 'link'
        | null
        | undefined;
}) {
    const router = useRouter();

    return (
        <Button
            variant={variant || 'default'}
            onClick={() => router.push(redirect)}
        >
            {text}
        </Button>
    );
}
