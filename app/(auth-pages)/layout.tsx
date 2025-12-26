import DotGrid from "@/components/kui/dot-grid";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const numberOfArms = Math.floor(Math.random() * 5 + 2);
  return (
    <div className="max-w-7xl flex flex-col gap-12 items-start">
      <DotGrid activePatternId="spiralPulse" config={{ arms: numberOfArms }} />
      {children}
    </div>
  );
}
