import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import V2Dashboard from '@/components/protected/v2/v2-dashboard';

export default async function V2Page() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect('/sign-in');
    }

    return <V2Dashboard />;
}
