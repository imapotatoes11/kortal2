import LoggedOutDotGridBackground from '@/components/kui/logged-out-dot-grid-background';
import ThemeSwitcherMinimal from '@/components/kui/theme-switcher-minimal';

export default async function Layout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="flex justify-center items-center min-h-screen w-screen p-4 relative overflow-hidden">
            <LoggedOutDotGridBackground />
            <ThemeSwitcherMinimal className="fixed z-20 top-8 right-8" />
            <div className="relative max-w-7xl flex flex-col gap-12 items-start">
                {children}
            </div>
        </main>
    );
}
