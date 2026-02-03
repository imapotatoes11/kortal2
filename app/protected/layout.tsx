import { EnvVarWarning } from '@/components/env-var-warning';
import FloatingWrapper from '@/components/floating-wrapper';
import Footer from '@/components/footer';
import HeaderAuth from '@/components/header-auth';
import { hasEnvVars } from '@/utils/supabase/check-env-vars';
import Link from 'next/link';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main>
            {/*<LoggedOutDotGridBackground />*/}
            <nav className="w-full backdrop-blur-2xl z-50 fixed top-0 flex justify-center border-b border-b-foreground/10 h-16">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                    <div className="flex gap-5 items-center font-semibold text-2xl">
                        <Link href={'/'}>
                            <span className="font-light">k</span>
                            <span className="font-bold">²</span>
                        </Link>
                    </div>
                    {!hasEnvVars ? <EnvVarWarning /> : <HeaderAuth />}
                </div>
            </nav>

            {/*<div className="flex flex-col h-screen justify-center items-center gap-20 max-w-5xl p-5 pt-20">
        {children}
      </div>*/}
            <div className="min-h-screen pt-20 px-4 sm:px-12 mx-auto w-full max-w-5xl">
                {children}
            </div>

            <FloatingWrapper />
            <Footer />
        </main>
    );
}
