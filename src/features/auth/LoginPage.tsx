import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RiBuilding2Line, RiShieldUserLine, RiUser3Line } from "@remixicon/react";
import { login, loginAsDemo } from "@/api/auth";
import { resetDb } from "@/api/db";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/Logo";
import { toast } from "@/stores/toast";
import { homeFor, useAuth } from "@/stores/auth";
import { loginSchema, type LoginInput } from "@/types/schemas";
import type { Role } from "@/types/domain";

const demoRoles: { role: Role; title: string; text: string; icon: React.ReactNode }[] = [
  {
    role: "customer",
    title: "Customer",
    text: "Rent and open lockers",
    icon: <RiUser3Line size={18} />,
  },
  {
    role: "manager",
    title: "Manager",
    text: "Subscribers and activity",
    icon: <RiBuilding2Line size={18} />,
  },
  {
    role: "admin",
    title: "Admin",
    text: "Dashboard and devices",
    icon: <RiShieldUserLine size={18} />,
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const signIn = useAuth((s) => s.signIn);
  const [demoLoading, setDemoLoading] = useState<Role | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginInput) => {
    try {
      const user = await login(values.email);
      signIn(user);
      navigate(homeFor(user.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not sign in");
    }
  };

  const onDemo = async (role: Role) => {
    setDemoLoading(role);
    const user = await loginAsDemo(role);
    signIn(user);
    navigate(homeFor(role));
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="animate-fade-up w-full max-w-md">
        <Link to="/" className="mb-8 flex justify-center">
          <Logo className="text-lg" />
        </Link>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h1 className="text-xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">
            Sign in, or jump straight in with a demo account.
          </p>

          <div className="mt-5 grid gap-2">
            {demoRoles.map((d) => (
              <button
                key={d.role}
                onClick={() => onDemo(d.role)}
                disabled={demoLoading !== null}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 text-left transition hover:border-accent disabled:opacity-60"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  {d.icon}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">Continue as {d.title}</span>
                  <span className="block text-xs text-muted">{d.text}</span>
                </span>
                {demoLoading === d.role && (
                  <span className="size-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                )}
              </button>
            ))}
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            or with email
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              placeholder="customer@locksmith.dev"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Any 6+ characters"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>
        </div>

        <button
          onClick={() => {
            resetDb();
            toast.info("Demo data reset");
          }}
          className="mx-auto mt-5 block cursor-pointer text-xs text-muted hover:text-fg"
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
