import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, BookOpen, Mail, Lock } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows, FloralDecor } from "@/components/Decor";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";
import useRedirectIfAuthed from "@/hooks/useRedirectIfAuthed";

export default function LoginDesktop() {
  const { t, lang, login } = useApp();
  const navigate = useNavigate();
  useRedirectIfAuthed();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isAr = lang === "ar";

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await login(email.trim(), password);
      navigate(
        postAuthPath({
          onboardingComplete: data.user?.onboarding_complete,
          joinedCommunityIds: data.joinedCommunityIds,
        })
      );
    } catch (err) {
      setError(err?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="login-screen">
      <AmbientGlows />
      <FloralDecor side="right" />
      <AuthHeader />

      <main className="flex-grow flex items-center justify-center p-10 relative z-10">
        <div
          className="login-card-desktop w-full max-w-[1040px] bg-white rounded-2xl shadow-[0_16px_40px_-24px_rgba(27,28,24,0.22)] border border-[var(--outline)]/50 overflow-hidden grid grid-cols-2"
          data-testid="login-card"
        >
          <section className="p-14 flex flex-col items-center justify-center text-center relative border-r border-gray-100">
            <h1 className="page-kicker mb-2">{t("welcomeTo")}</h1>
            <h1 className="page-title mb-8">
              <span className={isAr ? "font-arabic" : ""}>{t("welcomeBrand")}</span>
            </h1>
            <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4 text-start max-w-sm w-full shadow-[0_6px_24px_-12px_rgba(20,30,10,0.12)]">
              <div className="w-12 h-12 rounded-full bg-brand-green/40 flex items-center justify-center shrink-0">
                <BookOpen size={22} strokeWidth={1.4} className="text-brand-dark" />
              </div>
              <p className="text-sm text-brand-dark/75 leading-relaxed">{t("welcomeBlurb")}</p>
            </div>
          </section>

          <section className="p-14 flex flex-col justify-center">
            <form className="max-w-sm mx-auto w-full space-y-4" onSubmit={onSubmit}>
              <p className="text-sm text-brand-dark/65 mb-2">
                Demo login — any email + password works. Same credentials resume your profile.
              </p>
              <label className="block text-[15px] font-semibold text-brand-dark">Email</label>
              <div className="flex rounded-[1.1em] border border-brand-form-border bg-white overflow-hidden focus-within:border-brand-green">
                <span className="px-3 flex items-center text-brand-dark/40"><Mail size={18} /></span>
                <input
                  type="email"
                  data-testid="email-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 px-2 py-3.5 bg-transparent text-brand-dark focus:outline-none text-[15px]"
                  required
                />
              </div>
              <label className="block text-[15px] font-semibold text-brand-dark">Password</label>
              <div className="flex rounded-[1.1em] border border-brand-form-border bg-white overflow-hidden focus-within:border-brand-green">
                <span className="px-3 flex items-center text-brand-dark/40"><Lock size={18} /></span>
                <input
                  type="password"
                  data-testid="password-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose any password"
                  className="flex-1 px-2 py-3.5 bg-transparent text-brand-dark focus:outline-none text-[15px]"
                  required
                />
              </div>
              {error ? <p className="text-sm text-red-600" data-testid="login-error">{error}</p> : null}
              <button
                type="submit"
                data-testid="continue-demo-btn"
                disabled={busy}
                className="btn-pill green w-full mt-2 py-3.5 text-[15px]"
              >
                {busy ? "…" : "Continue"}
              </button>
              <div className="mt-4 flex items-start gap-3 justify-center text-center">
                <ShieldCheck size={18} strokeWidth={1.4} className="text-brand-dark/40 shrink-0 mt-0.5" />
                <p className="text-xs text-brand-dark/55 leading-relaxed max-w-[240px]">{t("secureInfo")}</p>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
