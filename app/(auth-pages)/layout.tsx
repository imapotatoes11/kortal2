import LoggedOutDotGridBackground from "@/components/kui/logged-out-dot-grid-background";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LoggedOutDotGridBackground />
      <div className="relative z-10 max-w-7xl flex flex-col gap-12 items-start">
        {children}
      </div>
    </>
  );
}
