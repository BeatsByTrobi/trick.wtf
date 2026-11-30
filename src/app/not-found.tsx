import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#07080d] px-4 py-16 text-center text-slate-100">
      <p className="font-mono text-xs uppercase tracking-widest text-purple-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        The page you are looking for does not exist on {SITE_NAME}.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
      >
        Return home
      </Link>
    </main>
  );
}
