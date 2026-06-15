export const metadata = {
  title: "Maybe next time.",
};

export default function CancelPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
        Maybe next time.
      </h1>
      <a
        href="/"
        className="rounded-full border border-black px-8 py-3 text-lg font-medium transition-colors hover:bg-black hover:text-white"
      >
        Actually, let me find out
      </a>
    </main>
  );
}
