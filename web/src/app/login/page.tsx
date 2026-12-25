import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      <AuthForm />
    </main>
  );
}