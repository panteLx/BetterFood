// Fallback for the implicit `children` slot of the root layout. The @modal
// slot has a [...catchAll] route, so it matches every URL — including route
// handlers (/api/**, icons, robots.txt) that have no page in `children`.
// Next 16.4 rejects that at build time (IncompatibleParallelRouteSlotsError)
// unless `children` has a default.tsx to fall back to. Never rendered for
// those URLs; it only satisfies the slot compatibility check.
export default function Default() {
  return null;
}
