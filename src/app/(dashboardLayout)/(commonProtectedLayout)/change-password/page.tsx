import { ChangePasswordForm } from "@/components/module/auth/AuthForms";
import { getUserInfo } from "@/services/auth.service";

export default async function ChangePasswordPage() {
  const profile = await getUserInfo();

  return (
    <section className="py-4">
      <ChangePasswordForm role={profile?.role ?? "PATIENT"} />
    </section>
  );
}