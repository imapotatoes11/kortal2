import { createClient } from '@/utils/supabase/server';
import FloatingFooter from './floating-footer';

export default async function FloatingWrapper() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { data: quotes } = await supabase.from('quotes').select('*');

    return <FloatingFooter user={user} quotes={quotes || []} />;
}
