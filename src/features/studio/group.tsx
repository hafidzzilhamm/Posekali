/** A titled block of controls inside an editor panel. */
export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6 last:mb-0">
      <h2 className="mb-2.5 truncate font-bold">{title}</h2>
      {children}
    </div>
  );
}
