import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Globe,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { to: "/", label: t("navHome"), icon: Library },
    { to: "/books", label: t("navCatalog"), icon: BookOpen },
    { to: "/dashboard", label: t("navDashboard"), icon: LayoutDashboard },
    ...(user?.role === "ADMIN" ? [{ to: "/admin", label: t("navAdmin"), icon: Shield }] : []),
  ];

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    notify("Signed out successfully.", "info");
    navigate("/login");
  }

  function copyMemberId() {
    if (!user?.memberId) return;
    navigator.clipboard.writeText(user.memberId);
    setCopied(true);
    notify("Member ID copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-paper-200/90 bg-paper-50/90 backdrop-blur-md transition-colors dark:border-charcoal-800 dark:bg-charcoal-950/90">
      <div className="mx-auto flex h-16 w-[min(1200px,92vw)] items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm transition-transform duration-200 group-hover:-rotate-6">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Aurelia<span className="text-brand-500">.</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative isolate flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-tab"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="absolute inset-0 z-0 rounded-xl bg-brand-50 dark:bg-brand-500/15"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Toggle (EN / မြန်မာ) */}
          <button
            onClick={toggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-paper-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-500/50 hover:text-brand-600 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-zinc-200 dark:hover:text-brand-400"
            title="Switch Language (English / Myanmar)"
          >
            <Globe className="h-3.5 w-3.5 text-brand-500" />
            <span>{lang === "en" ? "EN" : "မြန်မာ"}</span>
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-paper-200 bg-white text-stone-700 transition hover:border-brand-500/50 hover:text-brand-600 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-stone-300 dark:hover:text-brand-400"
            aria-label="Toggle color theme"
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "light" ? (
                <motion.span
                  key="moon"
                  initial={{ rotate: -60, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 60, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun"
                  initial={{ rotate: 60, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -60, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Sun className="h-4 w-4 text-amber-400" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Desktop Auth */}
          <div className="hidden items-center gap-2 md:flex">
            {!user ? (
              <>
                <Link to="/login" className="btn-secondary py-2 text-xs sm:text-sm">
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
                <Link to="/register" className="btn-primary py-2 text-xs sm:text-sm">
                  <UserPlus className="h-4 w-4" />
                  Join Free
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2.5 rounded-xl border border-paper-200 bg-white px-3 py-1.5 text-left transition hover:border-brand-500/40 dark:border-charcoal-700 dark:bg-charcoal-800"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                      {user.name}
                    </div>
                    <div className="font-mono text-[10px] font-medium text-brand-600 dark:text-brand-400">
                      {user.memberId}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-stone-400 transition-transform ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="surface-card absolute right-0 mt-2 w-64 p-3 shadow-lifted"
                    >
                      <div className="rounded-xl bg-paper-50 p-3 dark:bg-charcoal-800">
                        <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                          {user.email}
                        </p>
                        <div className="mt-2 flex items-center justify-between rounded-lg border border-paper-200 bg-white px-2.5 py-1.5 dark:border-charcoal-700 dark:bg-charcoal-900">
                          <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                            {user.memberId}
                          </span>
                          <button
                            onClick={copyMemberId}
                            className="rounded-md p-1 text-stone-500 transition hover:bg-paper-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-charcoal-700 dark:hover:text-white"
                            title="Copy Member ID"
                          >
                            {copied ? (
                              <Check className="h-3.5 w-3.5 text-forest-600 dark:text-forest-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-col gap-1">
                        <Link
                          to="/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-paper-100 dark:text-stone-200 dark:hover:bg-charcoal-800"
                        >
                          <LayoutDashboard className="h-4 w-4 text-brand-500" />
                          My Borrowed Books
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-paper-200 bg-white text-stone-700 md:hidden dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-stone-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-paper-200 bg-white md:hidden dark:border-charcoal-800 dark:bg-charcoal-900"
          >
            <div className="mx-auto flex w-[min(1200px,92vw)] flex-col gap-1.5 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-paper-100 dark:text-stone-200 dark:hover:bg-charcoal-800"
                  >
                    <Icon className="h-4 w-4 text-brand-500" />
                    {item.label}
                  </Link>
                );
              })}
              <div className="my-1.5 h-px bg-paper-200 dark:bg-charcoal-800" />
              {!user ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-secondary justify-center py-2 text-xs">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary justify-center py-2 text-xs">
                    Join Free
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-xl bg-paper-50 px-3 py-2 dark:bg-charcoal-800">
                    <div>
                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                        {user.name}
                      </p>
                      <p className="font-mono text-xs text-brand-600 dark:text-brand-400">
                        {user.memberId}
                      </p>
                    </div>
                    <button onClick={copyMemberId} className="btn-secondary px-2.5 py-1.5 text-xs">
                      {copied ? "Copied" : "Copy ID"}
                    </button>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
