import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#141415] px-6 py-16 text-[#ededed]">
      <div className="w-full max-w-md rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-8">
        <p className="font-mono text-xs text-[#85858b]">404</p>
        <h1 className="mt-3 text-xl font-medium leading-7 text-[#ededed]">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-5 text-[#a1a1a6]">
          The requested address does not exist on {SITE_NAME}.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-colors duration-150 hover:bg-white"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
