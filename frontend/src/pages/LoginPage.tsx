import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Info } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { PageShell } from "../components/ui/PageShell";
import { AuthForm } from "../components/auth/AuthForm";

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const loginNotice = searchParams.get("message") || "";

  const { loginSession } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      loginSession(res.data.token, res.data.user);
      notify(`Welcome back, ${res.data.user.name}!`, "success");
      navigate("/dashboard");
    } catch (e) {
      setError((e as Error).message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell>
      {loginNotice && (
        <div className="mx-auto mb-5 flex max-w-lg items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200">
          <Info className="h-4 w-4 shrink-0" />
          <span>{loginNotice}</span>
        </div>
      )}

      <AuthForm
        title="Welcome Back"
        subtitle="Sign in to access your reading dashboard, borrow volumes, and track due dates."
        fields={[
          {
            name: "email",
            label: "Email Address",
            type: "email",
            placeholder: "you@example.com",
            value: form.email,
            onChange: (v) => setForm({ ...form, email: v }),
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            placeholder: "Enter your password",
            value: form.password,
            onChange: (v) => setForm({ ...form, password: v }),
          },
        ]}
        submitLabel="Sign In"
        loadingLabel="Signing in..."
        loading={loading}
        error={error}
        onSubmit={onSubmit}
        footer={
          <>
            New to Aurelia Library?{" "}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Create a free account
            </Link>
          </>
        }
      />
    </PageShell>
  );
}
