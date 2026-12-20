"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changePasswordAction,
  forgotPasswordAction,
  registerPatientAction,
  resetPasswordAction,
  verifyEmailAction,
} from "@/services/authActions";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="mx-auto w-full max-w-md shadow-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer && (
        <CardFooter className="justify-center border-t pt-4">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}

function FormError({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <Alert variant="destructive" className="">
      <AlertDescription className="">{message}</AlertDescription>
    </Alert>
  );
}

function SubmitButton({
  pending,
  label,
}: {
  pending: boolean;
  label: string;
}) {
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
      {pending ? "Please wait..." : label}
    </Button>
  );
}

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="">
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        className=""
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onChange(event.currentTarget.value)
        }
      />
    </div>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: registerPatientAction,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await mutation.mutateAsync(form);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const setField = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <AuthCard
      title="Create your account"
      description="Register to book appointments and manage your healthcare."
      footer={
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="name"
          label="Full name"
          value={form.name}
          autoComplete="name"
          placeholder="Enter your full name"
          disabled={mutation.isPending}
          onChange={(value) => setField("name", value)}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={form.email}
          autoComplete="email"
          placeholder="Enter your email"
          disabled={mutation.isPending}
          onChange={(value) => setField("email", value)}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={form.password}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          disabled={mutation.isPending}
          onChange={(value) => setField("password", value)}
        />
        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={form.confirmPassword}
          autoComplete="new-password"
          placeholder="Repeat your password"
          disabled={mutation.isPending}
          onChange={(value) => setField("confirmPassword", value)}
        />
        <FormError message={error} />
        <SubmitButton pending={mutation.isPending} label="Create account" />
      </form>
    </AuthCard>
  );
}

export function VerifyEmailForm({ initialEmail = "" }: { initialEmail?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: verifyEmailAction,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await mutation.mutateAsync({ email, otp });
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.push("/login");
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <AuthCard
      title="Verify your email"
      description="Enter the 6-digit OTP sent to your email."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          autoComplete="email"
          disabled={mutation.isPending}
          onChange={setEmail}
        />
        <Field
          id="otp"
          label="Verification OTP"
          value={otp}
          placeholder="6-digit OTP"
          disabled={mutation.isPending}
          onChange={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
        />
        <FormError message={error} />
        <SubmitButton pending={mutation.isPending} label="Verify email" />
      </form>
    </AuthCard>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: forgotPasswordAction,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await mutation.mutateAsync({ email });
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <AuthCard
      title="Forgot password?"
      description="Enter your email and we will send a password reset OTP."
      footer={
        <Link
          href="/login"
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to login
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          autoComplete="email"
          placeholder="Enter your account email"
          disabled={mutation.isPending}
          onChange={setEmail}
        />
        <FormError message={error} />
        <SubmitButton pending={mutation.isPending} label="Send reset OTP" />
      </form>
    </AuthCard>
  );
}

export function ResetPasswordForm({ initialEmail = "" }: { initialEmail?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({
    email: initialEmail,
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: resetPasswordAction,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await mutation.mutateAsync(form);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.push("/login");
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const setField = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the OTP and choose a new password."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          value={form.email}
          autoComplete="email"
          disabled={mutation.isPending}
          onChange={(value) => setField("email", value)}
        />
        <Field
          id="otp"
          label="Reset OTP"
          value={form.otp}
          placeholder="6-digit OTP"
          disabled={mutation.isPending}
          onChange={(value) =>
            setField("otp", value.replace(/\D/g, "").slice(0, 6))
          }
        />
        <Field
          id="newPassword"
          label="New password"
          type="password"
          value={form.newPassword}
          autoComplete="new-password"
          disabled={mutation.isPending}
          onChange={(value) => setField("newPassword", value)}
        />
        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={form.confirmPassword}
          autoComplete="new-password"
          disabled={mutation.isPending}
          onChange={(value) => setField("confirmPassword", value)}
        />
        <FormError message={error} />
        <SubmitButton pending={mutation.isPending} label="Reset password" />
      </form>
    </AuthCard>
  );
}

export function ChangePasswordForm({
  role = "PATIENT",
}: {
  role?: "ADMIN" | "SUPER_ADMIN" | "DOCTOR" | "PATIENT";
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: changePasswordAction,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await mutation.mutateAsync(form);
      if (!result.success) {
        setError(result.message);
        return;
      }
      const dashboardPath =
        role === "DOCTOR"
          ? "/doctor"
          : role === "ADMIN" || role === "SUPER_ADMIN"
            ? "/admin/dashboard"
            : "/dashboard";
      router.replace(dashboardPath);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const setField = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <Card className="mx-auto w-full max-w-xl shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">
          Change {role === "DOCTOR" ? "doctor" : role === "ADMIN" || role === "SUPER_ADMIN" ? "admin" : "account"} password
        </CardTitle>
        <CardDescription>
          Use your current password to set a new password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field
            id="oldPassword"
            label="Current password"
            type="password"
            value={form.oldPassword}
            autoComplete="current-password"
            disabled={mutation.isPending}
            onChange={(value) => setField("oldPassword", value)}
          />
          <Field
            id="newPassword"
            label="New password"
            type="password"
            value={form.newPassword}
            autoComplete="new-password"
            disabled={mutation.isPending}
            onChange={(value) => setField("newPassword", value)}
          />
          <Field
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            value={form.confirmPassword}
            autoComplete="new-password"
            disabled={mutation.isPending}
            onChange={(value) => setField("confirmPassword", value)}
          />
          <FormError message={error} />
          <SubmitButton pending={mutation.isPending} label="Change password" />
        </form>
      </CardContent>
    </Card>
  );
}
