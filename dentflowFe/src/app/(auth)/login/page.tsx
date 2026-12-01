"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input-field";

const schema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") ?? "/dashboard";

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "dr.smith@brightsmile.demo", password: "demo12345" },
  });

  const login = useMutation({
    mutationFn: (values: FormValues) => authApi.login(values),
    onSuccess: () => {
      toast.success("Welcome back");
      router.replace(next);
    },
    onError: () => toast.error("Invalid email or password"),
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)]">
        <h1 className="font-heading text-2xl font-semibold text-primary">Sign in</h1>
        <p className="mt-1 text-sm text-muted">DentFlow clinic workspace</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit((v) => login.mutate(v))}
          noValidate
        >
          <InputField
            label="Email"
            type="email"
            autoComplete="email"
            error={form.formState.errors.email?.message}
            {...form.register("email")}
          />
          <InputField
            label="Password"
            type="password"
            autoComplete="current-password"
            error={form.formState.errors.password?.message}
            {...form.register("password")}
          />
          <Button type="submit" className="w-full" disabled={login.isPending}>
            {login.isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          <Link href="/forgot-password">Forgot password?</Link>
        </p>
        <p className="mt-2 text-center text-sm text-muted">
          New clinic? <Link href="/signup">Start free trial</Link>
        </p>
      </div>
    </div>
  );
}