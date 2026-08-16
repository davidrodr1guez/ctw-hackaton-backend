export function Fill({ value, max }: { value: number; max: number }) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="fill" aria-hidden="true">
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
