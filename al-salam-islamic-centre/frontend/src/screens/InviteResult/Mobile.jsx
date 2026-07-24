import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Award,
  UserPlus,
  Home,
  Info,
  Headphones,
  Phone,
  MessageCircle,
  Clock,
} from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows } from "@/components/Decor";
import { useApp } from "@/context/AppContext";
import { communities } from "@/data/mockData";

export default function InviteResultMobile() {
  const { user, t, l } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const communityId = location.state?.communityId ?? "quran";
  const community = communities.find((c) => c.id === communityId) ?? communities[0];
  const goDashboard = () => navigate("/dashboard");

  return (
    <div className="page-surface bg-brand-surface-soft" data-testid="invite-screen">
      <AmbientGlows />
      <AuthHeader
        rightSlot={
          <img
            alt="User Avatar"
            src={user.avatar}
            className="w-9 h-9 rounded-full object-cover border-2 border-brand-pink ms-2"
            data-testid="invite-avatar"
          />
        }
      />

      <main className="m-page relative z-10 w-full">
        <h1 className="page-title text-center mb-3">
          {t("communityInvitation")}
        </h1>

        <div className="auth-card-mobile w-full bg-white border border-brand-green/30 shadow-sm" data-testid="invite-card">
          <div className="bg-brand-surface-soft rounded-[1.35em] border border-brand-blue/30 p-4 mb-4">
            <div className="flex flex-col gap-4 mb-4">
              <div className="w-16 h-16 bg-brand-green/30 rounded-xl flex items-center justify-center shrink-0">
                <BookOpen size={28} strokeWidth={1.5} className="text-brand-dark/75" />
              </div>
              <div>
                <span className="inline-block bg-brand-pink/60 text-brand-dark text-[9px] font-bold uppercase tracking-wider py-0.5 px-2 rounded-full mb-1">
                  {t("invitedCommunity")}
                </span>
                <h3 className="section-title mb-1">
                  {l(community, "title")} — {l(community, "subtitle")}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-brand-dark/70 mb-2">
                  <span>{community.level}</span>
                  <span className="w-1 h-1 bg-brand-gray rounded-full" />
                  <span>{t("age")} {community.age}</span>
                </div>
                <p className="text-brand-dark/80 text-xs leading-relaxed">{t("foundationDesc")}</p>
              </div>
              <div className="flex gap-4 text-xs text-brand-dark/80">
                <div className="flex items-center gap-1.5">
                  <BookOpen size={14} className="text-brand-blue" strokeWidth={1.6} />
                  <span className="font-semibold">
                    {community.totalLessons} {t("lessons")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-brand-blue" strokeWidth={1.6} />
                  <span className="font-semibold">~ 6 Weeks</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-brand-green/30">
              <Feature icon={Calendar} title="Live Classes" desc="Weekly interactive sessions" />
              <Feature icon={CheckSquare} title="Quizzes & Tests" desc="Track your progress regularly" />
              <Feature icon={Award} title="Certificate" desc="Earn a certificate upon completion" />
            </div>
          </div>

          <div className="flex flex-col gap-2 mb-4">
            <button
              data-testid="join-invited-btn"
              onClick={goDashboard}
              className="w-full btn-pill green py-2.5 text-sm"
            >
              <UserPlus size={15} strokeWidth={1.7} /> {t("joinInvited")}
            </button>
            <button
              data-testid="go-to-dashboard-btn"
              onClick={goDashboard}
              className="w-full btn-pill ghost py-2.5 text-sm"
            >
              <Home size={15} strokeWidth={1.7} className="text-brand-dark/50" /> {t("goDashboard")}
            </button>
          </div>

          <div className="bg-brand-surface-soft rounded-xl border border-brand-green/20 p-3 flex items-start gap-2 text-xs text-brand-dark/80">
            <Info size={16} strokeWidth={1.6} className="text-brand-blue shrink-0 mt-0.5" />
            <p>
              You can view and manage all your communities and courses from your{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dashboard");
                }}
                className="text-brand-dark font-bold underline decoration-brand-blue"
              >
                dashboard
              </a>
              .
            </p>
          </div>
        </div>

        <div className="mt-5 auth-card-mobile w-full bg-white border border-brand-green/30 shadow-sm" data-testid="support-banner">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-brand-surface-soft rounded-full flex items-center justify-center text-brand-dark/55 shrink-0">
              <Headphones size={18} strokeWidth={1.6} />
            </div>
            <div>
              <h4 className="font-bold text-brand-dark text-sm mb-0.5">Need help?</h4>
              <p className="text-xs text-brand-dark/70">
                If you believe this is a mistake or need assistance, our team is ready to help.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-brand-green/30 rounded-full flex items-center justify-center text-brand-dark">
                <Phone size={13} strokeWidth={1.7} />
              </div>
              <div>
                <div className="font-bold text-brand-dark text-xs">+968 9123 4567</div>
                <div className="text-[10px] text-brand-dark/60">Available 9:00 AM – 6:00 PM (GST)</div>
              </div>
            </div>
            <button className="btn-pill ghost py-2 px-4 text-xs w-full">
              <MessageCircle size={14} className="text-[#25D366]" strokeWidth={1.7} />
              Message us on WhatsApp
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }) {
  return (
    <div className="flex gap-2">
      <Icon size={16} strokeWidth={1.6} className="text-brand-blue mt-0.5 shrink-0" />
      <div>
        <h5 className="text-xs font-semibold text-brand-dark">{title}</h5>
        <p className="text-[10px] text-brand-dark/60 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
