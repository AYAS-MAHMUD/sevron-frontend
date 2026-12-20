import { ResetPasswordForm } from "@/components/module/auth/AuthForms";

interface ResetPasswordParams {
  searchParams: Promise<{ email?: string }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordParams) {
  const params = await searchParams;
  return <ResetPasswordForm initialEmail={params.email ?? ""} />;
}