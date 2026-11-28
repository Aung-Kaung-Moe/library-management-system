import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";

type Field = {
  name: string;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

type Props = {
  title: string;
  subtitle: string;
  fields: Field[];
  submitLabel: string;
  loadingLabel: string;
  loading: boolean;
  error: string;
  footer?: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
};

export function AuthForm({
  title,
  subtitle,
  fields,
  submitLabel,
  loadingLabel,
  loading,
  error,
  footer,
  onSubmit,
}: Props) {
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      onSubmit={onSubmit}
      className="surface-card mx-auto w-full max-w-lg p-6 sm:p-8"
    >
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-100">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>
      </div>

      <div className="space-y-4">
        {fields.map((field) => {
          const isPassword = field.type === "password";
          const show = !!visiblePasswords[field.name];
          return (
            <div key={field.name}>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type={isPassword && show ? "text" : field.type || "text"}
                  placeholder={field.placeholder}
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  className={`field-input ${isPassword ? "pr-11" : ""}`}
                />
                {isPassword && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisiblePasswords((prev) => ({
                        ...prev,
                        [field.name]: !prev[field.name],
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 transition hover:text-stone-700 dark:hover:text-stone-200"
                    aria-label="Toggle password visibility"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200"
        >
          {error}
        </motion.p>
      )}

      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {loadingLabel}
          </>
        ) : (
          submitLabel
        )}
      </button>

      {footer && (
        <div className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">{footer}</div>
      )}
    </motion.form>
  );
}
