import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BetaDashboard from '@/components/protected/beta/beta-dashboard';

export default async function BetaPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect('/sign-in');
    }

    return <BetaDashboard />;
}
