import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, BookOpen, Mail, Lock } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows } from "@/components/Decor";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";
import useRedirectIfAuthed from "@/hooks/useRedirectIfAuthed";

export default function LoginMobile() {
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
    <div className="page-surface m-page-fill flex flex-col bg-brand-surface-soft" data-testid="login-screen">
      <AmbientGlows />
      <AuthHeader />

      <main className="m-main-center m-page relative z-10 w-full">
        <div className="auth-card-mobile w-full bg-white border border-black/5 overflow-hidden" data-testid="login-card">
          <section className="px-3 pt-3 pb-3 text-center border-b border-gray-100">
            <h1 className="page-kicker mb-1">{t("welcomeTo")}</h1>
            <h1 className="page-title mb-2">
              <span className={isAr ? "font-arabic" : ""}>{t("welcomeBrand")}</span>
            </h1>
            <div className="bg-brand-surface-soft border border-gray-100 rounded-lg p-2 flex items-center gap-2 text-start w-full">
              <div className="w-8 h-8 rounded-full bg-brand-green/40 flex items-center justify-center shrink-0">
                <BookOpen size={15} strokeWidth={1.4} className="text-brand-dark" />
              </div>
              <p className="m-text-caption text-brand-dark/75">{t("welcomeBlurb")}</p>
            </div>
          </section>

          <form className="px-3 py-3 space-y-3" onSubmit={onSubmit}>
            <p className="m-text-caption text-brand-dark/60">
              Demo login — any email + password. Same pair resumes your profile.
            </p>
            <label className="block m-text-body font-semibold text-brand-dark">Email</label>
            <div className="flex rounded-[0.85em] border border-brand-form-border bg-white overflow-hidden focus-within:border-brand-green">
              <span className="px-2.5 flex items-center text-brand-dark/40"><Mail size={16} /></span>
              <input
                type="email"
                data-testid="email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 min-w-0 px-2 py-3 bg-transparent focus:outline-none"
                required
              />
            </div>
            <label className="block m-text-body font-semibold text-brand-dark">Password</label>
            <div className="flex rounded-[0.85em] border border-brand-form-border bg-white overflow-hidden focus-within:border-brand-green">
              <span className="px-2.5 flex items-center text-brand-dark/40"><Lock size={16} /></span>
              <input
                type="password"
                data-testid="password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Any password"
                className="flex-1 min-w-0 px-2 py-3 bg-transparent focus:outline-none"
                required
              />
            </div>
            {error ? <p className="text-xs text-red-600" data-testid="login-error">{error}</p> : null}
            <button type="submit" data-testid="continue-demo-btn" disabled={busy} className="btn-pill green w-full mt-1">
              {busy ? "…" : "Continue"}
            </button>
            <div className="mt-2 flex items-start gap-1.5">
              <ShieldCheck size={14} strokeWidth={1.4} className="text-brand-dark/40 shrink-0 mt-0.5" />
              <p className="m-text-caption text-brand-dark/55">{t("secureInfo")}</p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
