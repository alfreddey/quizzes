/**
 * Ambient atmosphere: a fixed paper-grain layer plus a few slow-drifting
 * colour blobs behind all content. Purely decorative and non-interactive.
 */
export function GrainOverlay() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] grain opacity-[0.07] mix-blend-multiply"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-28 top-28 h-72 w-72 rounded-blob bg-clay-soft/40 blur-3xl animate-drift" />
        <div className="absolute -right-24 top-8 h-80 w-80 rounded-blob-2 bg-ochre-soft/40 blur-3xl animate-float-slow" />
        <div className="absolute left-1/3 -bottom-32 h-96 w-96 rounded-blob bg-moss-soft/30 blur-3xl animate-drift" />
        <div className="absolute right-1/4 top-1/2 h-64 w-64 rounded-blob-2 bg-rose-soft/30 blur-3xl animate-float" />
      </div>
    </>
  );
}
