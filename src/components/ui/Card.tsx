export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-brand-100 rounded-xl shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}
