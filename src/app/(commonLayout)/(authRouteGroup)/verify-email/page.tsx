import { VerifyEmailForm } from "@/components/module/auth/AuthForms";

interface VerifyEmailParams {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailParams) {
  const params = await searchParams;
  return <VerifyEmailForm initialEmail={params.email ?? ""} />;
}