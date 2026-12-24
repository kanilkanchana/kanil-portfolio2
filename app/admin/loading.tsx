export default function Loading() {
  return <div role="status" className="flex min-h-screen items-center justify-center gap-3 bg-[#080f19] text-cyan-100">
    <img src="/favicon.ico" alt="" width="36" height="36" className="animate-pulse"/> Opening dashboard…
  </div>;
}
