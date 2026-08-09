function pulseClasses() {
  return "animate-pulse rounded bg-muted/60";
}

/** A single line of skeleton text. */
export function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`${pulseClasses()} h-4 ${className}`} />;
}

/** A skeleton block (card-like). */
export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`${pulseClasses()} ${className}`} />;
}

/** A full skeleton card (for metric cards). */
export function SkeletonMetricCard() {
  return (
    <div className="rounded-xl border border-border bg-white p-6 shadow-sm space-y-3">
      <SkeletonBlock className="h-10 w-10 rounded-lg" />
      <SkeletonLine className="w-20" />
      <SkeletonLine className="w-28 h-6" />
    </div>
  );
}

/** A skeleton table row. */
export function SkeletonTableRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <SkeletonLine className="w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}

/** A full skeleton table with header and rows. */
export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {Array.from({ length: cols }).map((_, i) => (
                <th key={i} className="px-6 py-3">
                  <SkeletonLine className="w-16 h-3" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: rows }).map((_, i) => (
              <SkeletonTableRow key={i} cols={cols} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
