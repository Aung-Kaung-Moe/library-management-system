import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, Copy } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { PageShell } from "../components/ui/PageShell";
import { AuthForm } from "../components/auth/AuthForm";

export function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [memberId, setMemberId] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const { loginSession } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password || !form.confirmPassword || !form.phone) {
      setError("Please complete all fields.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMemberId(res.data.user.memberId);
      loginSession(res.data.token, res.data.user);
      notify("Account created! Your Member ID is ready.", "success");
    } catch (e) {
      setError((e as Error).message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  function copyId() {
    navigator.clipboard.writeText(memberId);
    setCopied(true);
    notify("Member ID copied!", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  if (memberId) {
    return (
      <PageShell>
        <motion.section
          initial={{ opacity: 0, scale: 0.95, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="surface-card mx-auto max-w-xl p-8 text-center"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-forest-600 dark:bg-emerald-500/20 dark:text-forest-400">
            <CheckCircle2 className="h-8 w-8" />
          </span>

          <h1 className="mt-5 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-100">
            Welcome to Aurelia
          </h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Your unique library Member ID has been issued. Keep it handy whenever you extend a loan.
          </p>

          <div className="mx-auto mt-6 flex max-w-xs items-center justify-between rounded-2xl border border-brand-500/30 bg-brand-50 px-5 py-3.5 dark:bg-brand-500/15">
            <span className="font-mono text-xl font-bold tracking-wider text-brand-600 dark:text-brand-400">
              {memberId}
            </span>
            <button
              onClick={copyId}
              className="rounded-xl bg-white p-2 text-brand-600 transition hover:bg-brand-500 hover:text-white dark:bg-charcoal-800 dark:text-brand-400"
              title="Copy Member ID"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          <p className="mt-4 text-xs font-medium text-rose-600 dark:text-rose-400">
            Save this Member ID — it is required to extend borrowed books.
          </p>

          <button onClick={() => navigate("/dashboard")} className="btn-primary mt-7 px-7 py-3">
            Continue to Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <AuthForm
        title="Join Aurelia Library"
        subtitle="Create your reader account and receive a personal Member ID instantly."
        fields={[
          {
            name: "name",
            label: "Full Name",
            placeholder: "e.g. Aung Kyaw",
            value: form.name,
            onChange: (v) => setForm({ ...form, name: v }),
          },
          {
            name: "email",
            label: "Email Address",
            type: "email",
            placeholder: "you@example.com",
            value: form.email,
            onChange: (v) => setForm({ ...form, email: v }),
          },
          {
            name: "phone",
            label: "Phone Number",
            placeholder: "09xxxxxxxxx",
            value: form.phone,
            onChange: (v) => setForm({ ...form, phone: v }),
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            placeholder: "Minimum 8 characters",
            value: form.password,
            onChange: (v) => setForm({ ...form, password: v }),
          },
          {
            name: "confirmPassword",
            label: "Confirm Password",
            type: "password",
            placeholder: "Re-enter password",
            value: form.confirmPassword,
            onChange: (v) => setForm({ ...form, confirmPassword: v }),
          },
        ]}
        submitLabel="Create Account"
        loadingLabel="Creating account..."
        loading={loading}
        error={error}
        onSubmit={onSubmit}
        footer={
          <>
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Sign in here
            </Link>
          </>
        }
      />
    </PageShell>
  );
}
