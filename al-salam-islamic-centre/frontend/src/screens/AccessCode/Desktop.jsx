import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Key, ShieldCheck, MessageCircle, Lock } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows, FloralDecor } from "@/components/Decor";
import { useApp } from "@/context/AppContext";

export default function AccessCodeDesktop() {
  const { t } = useApp();
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="access-code-screen">
      <AmbientGlows />
      <FloralDecor side="right" />
      <AuthHeader />

      <main className="flex-grow flex items-center justify-center p-10 relative z-10">
        <div className="bg-white rounded-[2em] shadow-[0_24px_60px_-32px_rgba(20,30,10,0.16)] border border-black/5 p-14 w-full max-w-[620px]" data-testid="access-code-card">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-brand-green/30 rounded-2xl flex items-center justify-center border border-brand-green/40">
              <ShieldCheck size={32} strokeWidth={1.5} className="text-brand-dark" />
            </div>
          </div>

          <div className="flex justify-center mb-4">
            <svg width="80" height="20" viewBox="0 0 100 20" fill="none">
              <path d="M30 10 Q50 0 70 10 Q50 20 30 10 Z" stroke="#BABCC5" strokeWidth="1" fill="none" />
              <circle cx="50" cy="10" r="2" fill="#BABCC5" />
              <path d="M10 10 L40 10 M60 10 L90 10" stroke="#BABCC5" strokeWidth="0.5" />
            </svg>
          </div>

          <div className="text-center mb-8">
            <h2 className="page-title mb-3">
              Temporary <span className="text-[#7CAF1A]">Access Code</span>
            </h2>
            <div className="w-12 h-px bg-brand-form-border/40 mx-auto mb-4" />
            <p className="text-sm text-brand-dark/60">{t("accessCodeBlurb")}</p>
          </div>

          <div className="space-y-2 mb-6">
            <label className="block text-sm font-semibold text-brand-dark">{t("accessCodeLabel")}</label>
            <div className="relative field-with-icon">
              <span className="field-icon-slot" aria-hidden="true">
                <Key size={18} strokeWidth={1.5} />
              </span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t("accessCodePlaceholder")}
                data-testid="access-code-input"
                className="input-soft text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="submit-access-code-btn"
            onClick={() => navigate("/onboarding")}
            className="btn-pill green w-full py-3.5 text-[15px]"
          >
            <Lock size={16} strokeWidth={1.6} />
            Submit access code
          </button>

          <div className="my-8 flex items-center gap-3">
            <div className="flex-1 h-px bg-brand-form-border/30" />
            <span className="text-xs text-brand-dark/50">{t("or")}</span>
            <div className="flex-1 h-px bg-brand-form-border/30" />
          </div>

          <button
            type="button"
            data-testid="back-to-whatsapp-btn"
            onClick={() => navigate("/login")}
            className="btn-pill ghost w-full py-3.5 text-[15px] border-brand-green"
          >
            <MessageCircle size={16} strokeWidth={1.6} className="text-[#25D366]" />
            Back to WhatsApp login
          </button>
        </div>
      </main>
    </div>
  );
}
