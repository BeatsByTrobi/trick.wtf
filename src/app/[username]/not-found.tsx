import { Compass } from "lucide-react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function ProfileNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#141415] px-6 py-16 text-[#ededed]">
      <div className="w-full max-w-md rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-8">
        <div className="flex items-center gap-2 font-mono text-xs text-[#85858b]">
          <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>404</span>
        </div>
        <h1 className="mt-4 text-xl font-medium leading-7 text-[#ededed]">
          Profile not found
        </h1>
        <p className="mt-2 text-sm leading-5 text-[#a1a1a6]">
          No page exists at this address on {SITE_NAME}. If the handle is valid, you can claim it now.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/signup"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-colors duration-150 hover:bg-white"
          >
            Claim this handle
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-4 text-sm font-normal text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.16]"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
