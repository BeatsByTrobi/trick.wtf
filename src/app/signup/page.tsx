import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentSession } from "@/lib/auth";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ username?: string }>;
}) {
  const session = await getCurrentSession();
  if (session) {
    redirect(session.profile ? "/dashboard" : "/onboarding");
  }

  const params = await searchParams;
  const initialUsername = typeof params.username === "string" ? params.username : "";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#07080d] px-4 py-12">
      <AuthForm mode="signup" initialUsername={initialUsername} hostLabel={SITE_NAME} />
    </main>
  );
}
