import LoggedOutDotGridBackground from "@/components/kui/logged-out-dot-grid-background";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/*<LoggedOutDotGridBackground />*/}
      <div className="relative z-10 w-full">{children}</div>
    </>
  );
}
