export default function Loading() {
  return (
    <div className="min-h-dvh bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-8 w-56 rounded-[10px] bg-surface-container-high" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-28 rounded-[16px] bg-surface-container-low border border-outline-variant" />
          <div className="h-28 rounded-[16px] bg-surface-container-low border border-outline-variant" />
          <div className="h-28 rounded-[16px] bg-surface-container-low border border-outline-variant" />
          <div className="h-28 rounded-[16px] bg-surface-container-low border border-outline-variant" />
        </div>
        <div className="h-72 rounded-[16px] bg-surface-container-low border border-outline-variant" />
      </div>
    </div>
  );
}
