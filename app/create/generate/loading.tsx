export default function LoadingShimmer() {
  return (
    <div className="min-h-screen animate-pulse motion-reduce:animate-none">
      <div className="mx-auto max-w-3xl px-6 pt-6">
        <div className="size-9 rounded-lg bg-neutral-800/60" />
        <div className="mt-12 h-10 w-80 rounded-lg bg-neutral-800/60" />
      </div>

      <div className="mx-auto mt-8 max-w-3xl space-y-4 px-6">
        <div className="h-52 rounded-xl border border-neutral-800/40 bg-neutral-900/30" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-36 rounded-full bg-neutral-800/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
