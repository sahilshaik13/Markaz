import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Clock, RotateCw, Phone, Key, LifeBuoy } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows, FloralDecor } from "@/components/Decor";
import { useApp } from "@/context/AppContext";

export default function OtpVerificationDesktop() {
  const { t } = useApp();
  const navigate = useNavigate();
  const [code, setCode] = useState(["", "2", "3", "4", "5", "6"]);
  const inputs = useRef([]);
  const [seconds, setSeconds] = useState(45);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const onChange = (i, v) => {
    if (!/^[0-9]?$/.test(v)) return;
    const next = [...code];
    next[i] = v;
    setCode(next);
    if (v && i < 5) inputs.current[i + 1]?.focus();
  };

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="otp-screen">
      <AmbientGlows />
      <FloralDecor side="left" />
      <AuthHeader />
      <main className="flex-grow flex items-center justify-center p-10 relative z-10">
        <div className="bg-white rounded-[2em] shadow-[0_24px_60px_-32px_rgba(20,30,10,0.16)] border border-black/5 p-12 w-full max-w-[560px] text-center" data-testid="otp-card">
          <div className="w-16 h-16 mx-auto bg-brand-green/40 rounded-full flex items-center justify-center mb-6">
            <MessageCircle size={28} strokeWidth={1.6} className="text-brand-dark" />
          </div>
          <h2 className="page-title mb-2">{t("verifyWA")}</h2>
          <p className="text-sm text-brand-dark/65 mb-1">{t("weSentTo")}</p>
          <p className="text-lg font-semibold text-brand-dark">+968 9xxx xxxx</p>
          <button type="button" data-testid="change-phone-btn-top" onClick={() => navigate("/login")} className="text-sm text-brand-dark/70 hover:underline mt-2 mb-8">Change phone number</button>
          <div className="flex justify-between gap-2 max-w-[420px] mx-auto mb-6">
            {code.map((v, i) => (
              <input key={i} ref={(el) => (inputs.current[i] = el)} value={v} onChange={(e) => onChange(i, e.target.value)} maxLength={1} inputMode="numeric" data-testid={`otp-input-${i}`} className="otp-box" />
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-brand-dark/65 mb-8">
            <Clock size={16} strokeWidth={1.6} /><span>{t("didntReceive")}</span>
            <span>{t("resendIn")} <strong className="text-brand-dark font-semibold">00:{seconds.toString().padStart(2, "0")}</strong></span>
          </div>
          <button type="button" data-testid="verify-code-btn" onClick={() => navigate("/onboarding")} className="btn-pill green w-full py-3.5 text-[15px] mb-6">Verify code</button>
          <div className="grid grid-cols-2 gap-3 mb-8">
            <button type="button" data-testid="resend-btn" className="btn-pill ghost py-2.5 text-sm" onClick={() => setSeconds(45)}><RotateCw size={15} /> {t("resendCode")}</button>
            <button type="button" data-testid="change-phone-btn" onClick={() => navigate("/login")} className="btn-pill ghost py-2.5 text-sm"><Phone size={15} /> Change phone number</button>
          </div>
          <div className="border-t border-brand-form-border/40 pt-6 space-y-4">
            <button type="button" data-testid="otp-use-access-code-btn" onClick={() => navigate("/access-code")} className="w-full flex items-center justify-center gap-2 text-sm font-medium text-brand-dark hover:underline"><Key size={15} /> Use temporary access code</button>
            <button type="button" data-testid="contact-support-btn" className="btn-pill ghost w-full py-3 text-sm border-brand-pink"><LifeBuoy size={15} /> Contact Support</button>
          </div>
        </div>
      </main>
    </div>
  );
}
