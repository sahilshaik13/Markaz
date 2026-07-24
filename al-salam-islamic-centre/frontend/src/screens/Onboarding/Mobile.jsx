import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Globe,
  User,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Check,
  BookOpen,
  Scroll,
  Heart,
  Users,
  Moon,
} from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows } from "@/components/Decor";
import { interestPills } from "@/data/mockData";
import { useApp } from "@/context/AppContext";
import { interestLabelKey } from "@/lib/i18n";

const iconMap = {
  book: BookOpen,
  arabic: null,
  scroll: Scroll,
  heart: Heart,
  globe: Globe,
  moon: Moon,
  users: Users,
};

export default function OnboardingMobile() {
  const { user, saveProfile, isRTL, t } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(new Set(user.interests || []));
  const [name, setName] = useState(user.name || "");
  const [gender, setGender] = useState(user.gender === "female" ? "Female" : "Male");
  const [language, setLanguage] = useState(user.language === "ar" ? "Arabic" : "English");
  const [isConvert, setIsConvert] = useState(!!user.is_convert);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = (k) => {
    const n = new Set(selected);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    setSelected(n);
  };

  const onContinue = async () => {
    setBusy(true);
    setError("");
    try {
      await saveProfile({
        display_name: name.trim() || user.email?.split("@")[0],
        gender: gender === "Female" ? "female" : "male",
        language: language === "Arabic" ? "ar" : "en",
        is_convert: isConvert,
        onboarding_complete: true,
      });
      navigate("/communities");
    } catch (err) {
      setError(err?.message || "Could not save profile");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-surface bg-brand-surface-soft" data-testid="onboarding-screen">
      <AmbientGlows />
      <AuthHeader />

      <main className="m-page relative z-10 w-full">
        <div className="auth-card-mobile w-full bg-white border border-black/5 p-3" data-testid="onboarding-card">
          <h1 className="page-title mb-3">
            {t("setupProfile")}
          </h1>

          <div className="relative mb-4 onboarding-stepper-mobile">
            <div className="absolute top-3 start-0 end-0 h-0.5 bg-brand-gray-2 rounded-full -z-0">
              <div className="absolute top-0 start-0 h-full bg-brand-green w-1/2 rounded-full" />
            </div>
            <div className="flex justify-between items-start text-sm relative z-10">
              <Step state="done" label={t("stepWelcome")} />
              <Step state="current" label={t("stepDetails")} />
              <Step state="upcoming" label={t("stepCommunities")} />
            </div>
          </div>

          <div className="m-stack-md mb-4">
            <Field label={t("preferredLanguage")} icon={Globe}>
              <select
                data-testid="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-soft text-sm appearance-none"
              >
                <option>English</option>
                <option>Arabic</option>
              </select>
              <ChevronCaret />
            </Field>
            <Field label={t("studentName")} icon={User}>
              <input
                type="text"
                data-testid="name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("namePlaceholder")}
                className="input-soft text-sm"
              />
            </Field>
            <Field label={t("gender")} icon={User} helper={t("genderHelp")}>
              <select
                data-testid="gender-select"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="input-soft text-sm appearance-none"
              >
                <option>Male</option>
                <option>Female</option>
              </select>
              <ChevronCaret />
            </Field>
            <Field label={t("convertLabel") || "New Muslim / Convert"} icon={Heart} helper={t("convertHelp") || "Suggests convert-friendly communities."}>
              <select
                data-testid="convert-select"
                value={isConvert ? "Yes" : "No"}
                onChange={(e) => setIsConvert(e.target.value === "Yes")}
                className="input-soft text-sm appearance-none"
              >
                <option>No</option>
                <option>Yes</option>
              </select>
              <ChevronCaret />
            </Field>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-brand-dark mb-3 flex flex-wrap items-center gap-1">
              {t("learningInterests")}{" "}
              <span className="font-normal text-brand-dark/55 text-xs">{t("selectApply")}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {interestPills.map((p) => {
                const Icon = iconMap[p.icon];
                const isSelected = selected.has(p.key);
                const bgMap = {
                  green: "border-brand-green/40 bg-brand-green/20",
                  pink: "border-brand-pink/50 bg-brand-pink/25",
                  blue: "border-brand-blue/50 bg-brand-blue/25",
                  peach: "border-brand-peach/50 bg-brand-peach/30",
                  gray: "border-brand-gray-2 bg-brand-surface-soft",
                };
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => toggle(p.key)}
                    data-testid={`interest-${p.key}`}
                    className={`interest-pill-mobile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-500 text-sm font-medium text-brand-dark ${bgMap[p.accent]} ${isSelected ? "ring-2 ring-brand-green ring-offset-1" : ""}`}
                  >
                    {p.icon === "arabic" ? (
                      <span className="font-arabic font-bold text-brand-brown">الله</span>
                    ) : Icon ? (
                      <Icon size={14} strokeWidth={1.6} />
                    ) : null}
                    {t(interestLabelKey(p.key))}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-brand-form-border/30 flex flex-col gap-3">
            {error ? <p className="text-xs text-red-600 text-center">{error}</p> : null}
            <button
              data-testid="onboarding-back-btn"
              onClick={() => navigate("/login")}
              className="btn-pill ghost px-6 py-2.5 text-sm w-full"
            >
              {isRTL ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
              {t("back")}
            </button>
            <button
              data-testid="onboarding-continue-btn"
              disabled={busy}
              onClick={onContinue}
              className="btn-pill green px-8 py-2.5 text-sm w-full"
            >
              {busy ? "…" : t("continue")}
              {isRTL ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function Step({ state, label }) {
  const map = {
    done: (
      <div className="w-7 h-7 rounded-full bg-brand-green text-brand-dark flex items-center justify-center shadow-[0_0_0_3px_#fff] relative z-10">
        <Check size={14} strokeWidth={2.4} />
      </div>
    ),
    current: (
      <div className="w-7 h-7 rounded-full bg-white border-2 border-brand-blue text-brand-dark font-semibold flex items-center justify-center text-xs shadow-[0_0_0_3px_#fff] relative z-10">
        2
      </div>
    ),
    upcoming: (
      <div className="w-7 h-7 rounded-full bg-brand-gray-2 text-brand-gray font-medium flex items-center justify-center text-xs relative z-10">
        3
      </div>
    ),
  };
  return (
    <div className="flex flex-col items-center gap-2 w-1/3">
      {map[state]}
      <span className={`step-label text-xs ${state === "upcoming" ? "text-brand-gray font-medium" : "text-brand-dark font-semibold"}`}>
        {label}
      </span>
    </div>
  );
}

function Field({ label, icon: Icon, helper, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-brand-dark mb-1.5">{label}</label>
      <div className="relative flex items-center">
        <div className="absolute start-3 text-brand-dark/45">
          <Icon size={15} strokeWidth={1.6} />
        </div>
        <div className="w-full ps-9">{children}</div>
      </div>
      {helper ? <p className="text-[10px] text-brand-dark/50 mt-1">{helper}</p> : null}
    </div>
  );
}

function ChevronCaret() {
  return (
    <ChevronDown
      size={14}
      className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-dark/40 pointer-events-none"
      strokeWidth={1.7}
    />
  );
}
