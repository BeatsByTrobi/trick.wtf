import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentSession } from "@/lib/auth";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  missing_token: "Magic link token was missing. Request a new link below.",
  invalid_magic_link: "That magic link has expired or was already used.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getCurrentSession();
  if (session) {
    redirect(session.profile ? "/dashboard" : "/onboarding");
  }

  const params = await searchParams;
  const initialError = params.error ? ERROR_MESSAGES[params.error] ?? "" : "";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#07080d] px-4 py-12">
      <AuthForm mode="login" initialError={initialError} hostLabel={SITE_NAME} />
    </main>
  );
}
