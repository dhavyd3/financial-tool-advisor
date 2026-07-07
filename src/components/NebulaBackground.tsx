/**
 * Fixed, non-interactive cosmic backdrop: near-black base with a few low-opacity
 * blurred radial nebula blobs in violet/magenta. Restrained — not a gaudy
 * nebula mess. Purely decorative, so it's a server component and aria-hidden.
 */
export function NebulaBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 80% at 50% -10%, #0E0A1A 0%, #0B0B12 55%)",
      }}
    >
      <div
        className="absolute -top-32 left-1/2 h-[46rem] w-[46rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.22) 0%, rgba(139,92,246,0) 70%)",
        }}
      />
      <div
        className="absolute -right-40 top-1/3 h-[34rem] w-[34rem] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(217,70,239,0.14) 0%, rgba(217,70,239,0) 70%)",
        }}
      />
      <div
        className="absolute -left-40 bottom-0 h-[30rem] w-[30rem] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.14) 0%, rgba(99,102,241,0) 70%)",
        }}
      />
    </div>
  );
}
