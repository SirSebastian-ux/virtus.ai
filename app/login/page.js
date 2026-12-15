"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const supabase = createClient();

  function getSafeNextPath() {
    if (typeof window === "undefined") return "/";

    const params = new URLSearchParams(window.location.search);
    const nextFromUrl = params.get("next") || "";
    const nextFromStorage = localStorage.getItem("virtus_login_next") || "";
    const next = nextFromUrl || nextFromStorage || "/";

    if (!next.startsWith("/") || next.startsWith("//") ||
        next === "/login" || next.startsWith("/login?") || next.startsWith("/login#")) return "/";

    return next;
  }

  function rememberNextPath() {
    const next = getSafeNextPath();

    localStorage.setItem("virtus_login_next", next);

    return next;
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [resending, setResending] = useState(false);

  async function resendConfirmation() {
    if (!confirmationEmail || resending || loading) return;
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: confirmationEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(rememberNextPath())}`,
        },
      });
      setMessage(error
        ? "We couldn’t resend the link just now. Wait a moment and try again."
        : "Check your inbox and spam folder for a new confirmation link. You don’t need to create another account.");
    } catch {
      setMessage("We couldn’t resend the link just now. Wait a moment and try again.");
    } finally {
      setResending(false);
    }
  }

  // Authentication remains valid when Android Back restores an older login URL.
  // Never show the sign-in form to an already signed-in user.
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active || error || !data?.user) return;
      window.location.replace(getSafeNextPath());
    }).catch(() => {});
    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") queueMicrotask(() => setMode("signup"));
  }, []);

  useEffect(() => {
    function syncLoginAppearance() {
      const savedAppearance = localStorage.getItem("virtus_appearance");
      const nextAppearance = savedAppearance === "light" ? "light" : "dark";

      document.documentElement.setAttribute(
        "data-virtus-appearance",
        nextAppearance
      );
    }

    syncLoginAppearance();

    window.addEventListener("storage", syncLoginAppearance);
    window.addEventListener("focus", syncLoginAppearance);

    return () => {
      window.removeEventListener("storage", syncLoginAppearance);
      window.removeEventListener("focus", syncLoginAppearance);
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setConfirmationEmail("");
    const address = email.trim();

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: address,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(rememberNextPath())}`,
          },
        });

        if (error) {
          setMessage("Error: " + error.message);
        } else {
          setMessage("Account created. Check your email and confirm your account. After confirmation, Virtus will return you to the page you opened.");
          setConfirmationEmail(address);
          setPassword("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: address,
          password,
        });

        if (error) {
          if (error.code === "email_not_confirmed" || /email not confirmed/i.test(error.message)) {
            setConfirmationEmail(address);
            setMessage("Confirm your email before signing in. Check your inbox and spam folder, or request a new link below.");
          } else {
            setMessage(error.message);
          }
        } else {
          const guestId =
            typeof window !== "undefined"
              ? localStorage.getItem("virtus_guest_id")
              : null;

          if (guestId) {
            try {
              await fetch("/api/auth/claim-guest", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ guestId }),
              });

              localStorage.removeItem("virtus_guest_access");
              localStorage.removeItem("virtus_guest_recent_chats");
              localStorage.removeItem("virtus_guest_id");
              localStorage.removeItem("virtus_chat_id");
            } catch (claimError) {
              console.error("CLAIM GUEST ERROR:", claimError);
            }
          }

          const nextPath = rememberNextPath();

          setMessage("Signed in successfully.");
          localStorage.removeItem("virtus_login_next");
          // Replace the login history entry so Android Back cannot reopen a stale sign-in form.
          window.location.replace(nextPath);
        }
      }
    } catch (error) {
      setMessage("Something went wrong.");
    }

    setLoading(false);
  }

  return (
    <main className="virtus-interior min-h-screen flex items-center justify-center px-5 py-12">
      <div className="virtus-interior-panel w-full max-w-[480px] rounded-[2rem] p-7 sm:p-10">
        <div className="mb-6 flex flex-col items-center gap-2 border-b border-[#d8bd85]/15 pb-6"><img src="/virtus-aurum-emblem.svg" alt="Virtus AI shield" width="78" height="78" className="h-[88px] w-auto object-contain" /><p className="virtus-interior-brand-name font-serif text-2xl tracking-wider text-[#e8c985]">Virtus <span className="text-[#8ad5e6]">AI</span></p><p className="text-[10px] uppercase tracking-[0.2em] text-[#d8bd85]">By Enhanced Wellness Solutions</p></div>

        <h1 className="mt-3 text-3xl font-semibold virtus-theme-title">
          {mode === "signup" ? "Create account" : "Sign in"}
        </h1>

        <p className="mt-2 mb-6 text-sm leading-6 virtus-theme-muted">
          Access Virtus AI with your personal account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-[#0b211f]/65 rounded-2xl border border-[#d8bd85]/20 px-4 py-4 shadow-sm shadow-sky-950/10">
            <label htmlFor="virtus-login-email" className="block text-xs uppercase tracking-[0.18em] text-[#d8bd85]">
              Email
            </label>
            <input
              id="virtus-login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setConfirmationEmail(""); }}
              className="bg-[#081b1a] text-[#f5f3ec] placeholder:text-[#8daba5] focus:border-[#d8bd85] mt-3 w-full rounded-2xl border border-[#d8bd85]/30 px-4 py-3 text-sm outline-none transition"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="bg-[#0b211f]/65 rounded-2xl border border-[#d8bd85]/20 px-4 py-4 shadow-sm shadow-sky-950/10">
            <label className="block text-xs uppercase tracking-[0.18em] text-[#d8bd85]">
              Password
            </label>
            <div className="relative mt-3">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-[#081b1a] text-[#f5f3ec] placeholder:text-[#8daba5] focus:border-[#d8bd85] w-full rounded-2xl border border-[#d8bd85]/30 px-4 py-3 pr-14 text-sm outline-none transition"
                placeholder="Enter password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl text-[#d8bd85] transition hover:bg-sky-950/35 hover:text-sky-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M3 3l18 18" />
                    <path d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58" />
                    <path d="M9.88 4.24A10.72 10.72 0 0 1 12 4c7 0 10 8 10 8a15.88 15.88 0 0 1-3.21 4.46" />
                    <path d="M6.61 6.61C3.98 8.36 2 12 2 12s3 8 10 8a10.84 10.84 0 0 0 5.39-1.39" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="virtus-gold-button w-full py-3 text-sm disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
              ? "Create account"
              : "Sign in"}
          </button>
        </form>

        {message ? (
          <p role="status" className="virtus-theme-card mt-4 rounded-2xl border border-[#d8bd85]/20 px-4 py-3 text-sm virtus-theme-title">
            {message}
          </p>
        ) : null}

        {confirmationEmail && (
          <button type="button" onClick={resendConfirmation} disabled={resending || loading}
            className="mt-3 block min-h-9 rounded-lg border border-[#d8bd85]/40 px-3 py-2 text-sm text-[#f5e0aa] disabled:opacity-50">
            {resending ? "Sending link…" : "Resend confirmation email"}
          </button>
        )}

        {mode === "login" ? (
          <a
            href="/forgot-password"
            className="mt-5 inline-block text-sm text-[#d8bd85] transition hover:text-[#f5e0aa]"
          >
            Forgot password?
          </a>
        ) : null}

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMessage("");
            setConfirmationEmail("");
          }}
          className="mt-6 block text-sm text-[#d8bd85] transition hover:text-[#f5e0aa]"
        >
          {mode === "login"
            ? "Need an account? Create one"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </main>
  );
}
