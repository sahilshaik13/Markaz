import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Pencil,
  User2,
  Phone,
  Globe,
  GraduationCap,
  Calendar,
  CheckSquare,
  HelpCircle,
  ChevronRight,
  Headphones,
  LogOut,
  Lock,
  BookOpen,
  Heart,
  Book,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/DashboardHeader";
import { useApp } from "@/context/AppContext";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useProgress } from "@/context/ProgressContext";
import { ProfileCommunitiesSkeleton } from "@/components/LoadingSkeletons";

export default function ProfileMobile() {
  const { user, isRTL, t, l, logout } = useApp();
  const { getProfileStats } = useProgress();
  const { communities, loading } = useDashboardData();
  const profileStats = getProfileStats();
  const navigate = useNavigate();

  return (
    <div className="page-surface bg-brand-surface" data-testid="profile-screen">
      <DashboardHeader />

      <main className="m-page w-full">
        <div className="mb-3 flex justify-between items-center w-full">
          <h1 className="page-title">{t("profileTitle")}</h1>
          <button
            data-testid="profile-back-btn"
            onClick={() => navigate("/dashboard")}
            className="btn-pill ghost py-1.5 px-3 text-xs"
          >
            {isRTL ? <ArrowLeft size={13} className="rotate-180" /> : <ArrowLeft size={13} />}
            {t("back")}
          </button>
        </div>

        <div className="m-stack-lg w-full">
          <div className="m-card bg-white border border-brand-gray-2/60 shadow-sm flex flex-col items-center text-center w-full" data-testid="user-profile-card">
            <div className="profile-avatar-wrap relative mx-auto mb-3 shrink-0">
              <div className="profile-avatar-mobile rounded-full overflow-hidden bg-brand-surface-soft border-[3px] border-white shadow-md">
                <img alt={user.name} className="h-full w-full object-cover" src={user.avatar} />
              </div>
              <button
                type="button"
                aria-label="Change profile photo"
                className="profile-avatar-camera absolute z-10 flex items-center justify-center rounded-full border border-brand-gray-2 bg-white text-brand-dark shadow-sm"
              >
                <Camera size={15} strokeWidth={1.7} />
              </button>
            </div>

            <h2 className="section-title mb-1.5">{user.name}</h2>
            <div className="flex items-center gap-2 justify-center mb-4">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-brand-green/30 text-brand-dark border border-brand-green">
                Student ID
              </span>
              <span className="text-sm text-brand-dark/65 font-medium">{user.studentId}</span>
            </div>

            <button className="btn-pill green py-2 px-4 text-xs mb-5 w-full">
              <Pencil size={13} strokeWidth={1.7} />
              Edit profile
            </button>

            <div className="grid grid-cols-2 gap-y-5 gap-x-4 w-full">
              <StatLine
                icon={User2}
                label="Gender"
                value={user.gender === "female" ? "Female" : "Male"}
              />
              <StatLine
                icon={Heart}
                label="New Muslim"
                value={user.is_convert ? "Yes" : "No"}
              />
              <StatLine icon={Phone} label="Phone Number" value={user.phone} />
              <StatLine
                icon={Globe}
                label="Preferred Language"
                value={user.language === "ar" ? "Arabic" : "English"}
              />
              <StatLine icon={GraduationCap} label="Current Level" value="Intermediate" />
              <StatLine icon={Calendar} label="Member Since" value={user.memberSince} />
            </div>
            <p className="mt-4 text-[10px] text-brand-dark/50">
              Gender and convert status are locked after setup.
            </p>
          </div>

          <div className="bg-white rounded-[1.35em] p-5 border border-brand-gray-2/60 shadow-sm w-full text-center" data-testid="overall-progress">
            <div className="flex flex-col items-center mb-5">
              <h3 className="section-title mb-1">Overall progress</h3>
              <button className="text-xs font-medium text-brand-dark flex items-center">
                View progress <ChevronRight size={12} className="ms-0.5" strokeWidth={1.7} />
              </button>
            </div>
            <div className="flex flex-col gap-5">
              <StatCard
                icon={CheckSquare}
                bg="bg-brand-green/40"
                value={`${profileStats.lessonsCompleted.percent}%`}
                label="Lessons completed"
                fraction={`${profileStats.lessonsCompleted.value} / ${profileStats.lessonsCompleted.total}`}
              />
              <StatCard
                icon={HelpCircle}
                bg="bg-brand-blue/40"
                value={`${profileStats.testsPassed.percent}%`}
                label="Tests passed"
                fraction={`${profileStats.testsPassed.value} / ${profileStats.testsPassed.total}`}
              />
            </div>
          </div>

          <div className="bg-white rounded-[1.35em] p-5 border border-brand-gray-2/60 shadow-sm w-full" data-testid="enrolled-communities">
            <div className="flex flex-col items-center text-center mb-5">
              <h3 className="section-title mb-1">Enrolled communities</h3>
              <button className="text-xs font-medium text-brand-dark flex items-center">
                View all <ChevronRight size={12} className="ms-0.5" strokeWidth={1.7} />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {loading && <ProfileCommunitiesSkeleton />}
              {!loading && !communities.length && (
                <p className="text-xs text-brand-dark/50 text-center">No communities yet.</p>
              )}
              {communities.map((c) => {
                const accentBg = {
                  green: "bg-brand-green/40",
                  pink: "bg-brand-pink/50",
                  blue: "bg-brand-blue/40",
                  peach: "bg-brand-peach/40",
                }[c.accent] || "bg-brand-green/40";
                const icon =
                  c.icon === "arabic" ? null : c.icon === "heart" ? Heart : c.icon === "book" ? Book : BookOpen;
                return (
                  <div key={c.id} className="flex flex-col gap-3 p-4 bg-brand-surface-soft rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 shrink-0 ${accentBg} rounded-xl flex items-center justify-center text-brand-dark`}>
                        {c.icon === "arabic" ? (
                          <span className="font-arabic font-bold text-xl">الله</span>
                        ) : (
                          React.createElement(icon, { size: 22, strokeWidth: 1.6 })
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${accentBg} text-brand-dark uppercase tracking-wider mb-1`}>
                          Community
                        </span>
                        <h4 className="text-base font-display font-medium text-brand-dark truncate">{c.title}</h4>
                      </div>
                      <span className="text-xs text-brand-dark/55 shrink-0">
                        {(c.courses || []).length} courses
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard")}
                      className="text-xs font-medium text-brand-dark text-start"
                    >
                      Open on dashboard
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4 w-full">
            <QuickAccess
              icon={Headphones}
              title="Contact Markaz"
              desc="Get help from our support team for any questions."
              btn="Contact Markaz"
              btnClass="btn-pill green"
              dataTestId="contact-markaz"
              onClick={() =>
                toast.success("Message received — our team will get back to you soon.")
              }
            />
            <div className="bg-brand-pink/10 rounded-[1.35em] p-5 border border-brand-pink/30 shadow-sm flex flex-col items-center text-center">
              <div className="w-10 h-10 bg-brand-pink/40 rounded-xl flex items-center justify-center text-brand-dark mb-3">
                <LogOut size={20} strokeWidth={1.7} />
              </div>
              <h4 className="text-base font-medium text-brand-dark mb-1">Log out</h4>
              <p className="text-xs text-brand-dark/70 mb-4">
                Sign out from your account and secure your session.
              </p>
              <button
                data-testid="logout-btn"
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
                className="btn-pill pink py-2 px-4 text-xs w-full"
              >
                Log out
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-brand-gray-2/60 shadow-sm flex flex-col items-center text-center gap-3">
            <div className="w-10 h-10 bg-brand-green/30 rounded-full flex items-center justify-center text-brand-dark shrink-0">
              <Lock size={20} strokeWidth={1.7} />
            </div>
            <div>
              <h5 className="text-sm font-medium text-brand-dark mb-0.5">Your account is secure</h5>
              <p className="text-xs text-brand-dark/55">
                We use secure encryption to protect your information and privacy.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatLine({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col items-center text-center gap-1.5">
      <div className="text-brand-dark/55 bg-brand-surface-soft p-2 rounded-full">
        <Icon size={18} strokeWidth={1.7} />
      </div>
      <div>
        <p className="text-xs text-brand-dark/55 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-brand-dark">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, bg, value, label, fraction }) {
  return (
    <div className="flex-1 pt-2">
      <div className={`w-12 h-12 mx-auto ${bg} rounded-xl flex items-center justify-center text-brand-dark mb-3`}>
        <Icon size={20} strokeWidth={1.7} />
      </div>
      <div className="text-xl font-semibold text-brand-dark mb-0.5">{value}</div>
      <div className="text-xs text-brand-dark/55 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-brand-dark">{fraction}</div>
    </div>
  );
}

function QuickAccess({ icon: Icon, title, desc, btn, btnClass, dataTestId, onClick }) {
  return (
    <div
      className="bg-white rounded-[1.35em] p-5 border border-brand-gray-2/60 shadow-sm flex flex-col items-center text-center"
      data-testid={dataTestId}
    >
      <div className="w-10 h-10 bg-brand-green/30 rounded-xl flex items-center justify-center text-brand-dark mb-3">
        <Icon size={20} strokeWidth={1.7} />
      </div>
      <h4 className="text-base font-medium text-brand-dark mb-1">{title}</h4>
      <p className="text-xs text-brand-dark/55 mb-4">{desc}</p>
      <button type="button" onClick={onClick} className={`${btnClass} py-2 px-4 text-xs w-full`}>
        {btn} <ChevronRight size={12} strokeWidth={1.7} />
      </button>
    </div>
  );
}
