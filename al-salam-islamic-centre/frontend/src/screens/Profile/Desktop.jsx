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

export default function ProfileDesktop() {
  const { user, isRTL, logout } = useApp();
  const { getProfileStats } = useProgress();
  const { communities, loading } = useDashboardData();
  const profileStats = getProfileStats();
  const navigate = useNavigate();

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface" data-testid="profile-screen">
      <DashboardHeader />

      <main className="app-shell flex-grow py-8 sm:py-10 relative">
        <div className="mb-8 flex justify-between items-center w-full">
          <h1 className="page-title">Profile</h1>
          <button
            data-testid="profile-back-btn"
            onClick={() => navigate("/dashboard")}
            className="btn-pill ghost py-2 px-4 text-sm"
          >
            {isRTL ? <ArrowLeft size={14} className="rotate-180" /> : <ArrowLeft size={14} />}
            Back
          </button>
        </div>

        <div className="flex flex-col gap-8 w-full">
          <div className="bg-white rounded-[1.875em] p-8 border border-brand-gray-2/60 shadow-sm flex flex-col items-center text-center relative w-full card-interactive" data-testid="user-profile-card">
            <div className="relative shrink-0 mb-6">
              <div className="w-40 h-40 rounded-full overflow-hidden bg-brand-surface-soft flex items-center justify-center mx-auto border-4 border-white shadow-lg">
                <img alt={user.name} className="w-full h-full object-cover" src={user.avatar} />
              </div>
              <button className="absolute bottom-2 end-2 bg-white p-2.5 rounded-full border border-brand-gray-2 shadow-sm text-brand-dark hover:bg-brand-surface-soft transition-all duration-500">
                <Camera size={18} strokeWidth={1.7} />
              </button>
            </div>

            <h2 className="section-title mb-3">{user.name}</h2>
            <div className="flex items-center gap-3 justify-center mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-brand-green/30 text-brand-dark border border-brand-green">
                Student ID
              </span>
              <span className="text-base text-brand-dark/65 font-medium">{user.studentId}</span>
            </div>

            <button className="btn-pill green py-2.5 px-5 text-sm mb-8">
              <Pencil size={14} strokeWidth={1.7} />
              Edit profile
            </button>

            <div className="grid grid-cols-3 gap-y-7 gap-x-12 w-full text-start justify-items-center">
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
            <p className="mt-6 text-xs text-brand-dark/50 max-w-md">
              Gender and convert status are locked after setup — they control which communities you can join.
            </p>
          </div>

          <div className="bg-white rounded-[1.875em] p-8 border border-brand-gray-2/60 shadow-sm w-full text-center card-interactive" data-testid="overall-progress">
            <div className="flex flex-col items-center mb-8">
              <h3 className="section-title mb-2">Overall progress</h3>
              <button className="text-sm font-medium text-brand-dark hover:underline flex items-center transition-all duration-500">
                View progress <ChevronRight size={14} className="ms-1" strokeWidth={1.7} />
              </button>
            </div>
            <div className="flex flex-row gap-8 justify-center max-w-2xl mx-auto divide-x divide-brand-gray-2/60">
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

          <div className="bg-white rounded-[1.875em] p-8 border border-brand-gray-2/60 shadow-sm w-full card-interactive" data-testid="enrolled-communities">
            <div className="flex flex-col items-center text-center mb-8">
              <h3 className="section-title mb-2">Enrolled communities</h3>
              <button className="text-sm font-medium text-brand-dark hover:underline flex items-center transition-all duration-500">
                View all <ChevronRight size={14} className="ms-1" strokeWidth={1.7} />
              </button>
            </div>
            <div className="flex flex-col gap-5">
              {loading && <ProfileCommunitiesSkeleton />}
              {!loading && !communities.length && (
                <p className="text-sm text-brand-dark/50 text-center">No communities yet. Browse to join one.</p>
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
                  <div key={c.id} className="flex flex-row items-start gap-6 p-6 bg-brand-surface-soft rounded-xl">
                    <div className={`w-16 h-16 shrink-0 ${accentBg} rounded-2xl flex items-center justify-center text-brand-dark`}>
                      {c.icon === "arabic" ? (
                        <span className="font-arabic font-bold text-2xl">الله</span>
                      ) : (
                        React.createElement(icon, { size: 28, strokeWidth: 1.6 })
                      )}
                    </div>
                    <div className="flex-1 w-full">
                      <div className="flex flex-row justify-between items-end mb-3 gap-2">
                        <div className="flex flex-col items-start">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${accentBg} text-brand-dark uppercase tracking-wider mb-2`}>
                            Community
                          </span>
                          <h4 className="text-lg font-display font-medium text-brand-dark">{c.title}</h4>
                        </div>
                        <span className="text-sm text-brand-dark/55">
                          {(c.courses || []).length} courses
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="text-sm font-medium text-brand-dark hover:underline"
                      >
                        Open on dashboard
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-row gap-6 w-full max-w-4xl mx-auto">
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
            <div className="bg-brand-pink/10 rounded-[1.875em] p-6 border border-brand-pink/30 shadow-sm flex flex-col items-center text-center flex-1 card-interactive">
              <div className="w-12 h-12 bg-brand-pink/40 rounded-xl flex items-center justify-center text-brand-dark mb-4">
                <LogOut size={22} strokeWidth={1.7} />
              </div>
              <h4 className="text-lg font-medium text-brand-dark mb-2">Log out</h4>
              <p className="text-sm text-brand-dark/70 mb-6 flex-1">
                Sign out from your account and secure your session.
              </p>
              <button
                data-testid="logout-btn"
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
                className="btn-pill pink py-2.5 px-5 text-sm w-full max-w-xs"
              >
                Log out
              </button>
            </div>
          </div>

          <div className="w-full max-w-4xl mx-auto mt-2">
            <div className="bg-white rounded-xl p-5 border border-brand-gray-2/60 shadow-sm flex flex-row items-center text-start gap-4 justify-center card-interactive">
              <div className="w-12 h-12 bg-brand-green/30 rounded-full flex items-center justify-center text-brand-dark shrink-0">
                <Lock size={22} strokeWidth={1.7} />
              </div>
              <div>
                <h5 className="text-base font-medium text-brand-dark mb-1">Your account is secure</h5>
                <p className="text-sm text-brand-dark/55">
                  We use secure encryption to protect your information and privacy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatLine({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="text-brand-dark/55 bg-brand-surface-soft p-3 rounded-full">
        <Icon size={22} strokeWidth={1.7} />
      </div>
      <div>
        <p className="text-sm text-brand-dark/55 mb-1">{label}</p>
        <p className="text-base font-medium text-brand-dark">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, bg, value, label, fraction }) {
  return (
    <div className="flex-1 pt-0 px-4">
      <div className={`w-14 h-14 mx-auto ${bg} rounded-xl flex items-center justify-center text-brand-dark mb-4`}>
        <Icon size={22} strokeWidth={1.7} />
      </div>
      <div className="text-4xl font-semibold text-brand-dark mb-2">{value}</div>
      <div className="text-sm text-brand-dark/55 mb-1">{label}</div>
      <div className="text-base font-medium text-brand-dark">{fraction}</div>
    </div>
  );
}

function QuickAccess({ icon: Icon, title, desc, btn, btnClass, dataTestId, onClick }) {
  return (
    <div
      className="bg-white rounded-[1.875em] p-6 border border-brand-gray-2/60 shadow-sm flex flex-col items-center text-center flex-1 card-interactive"
      data-testid={dataTestId}
    >
      <div className="w-12 h-12 bg-brand-green/30 rounded-xl flex items-center justify-center text-brand-dark mb-4">
        <Icon size={22} strokeWidth={1.7} />
      </div>
      <h4 className="text-lg font-medium text-brand-dark mb-2">{title}</h4>
      <p className="text-sm text-brand-dark/55 mb-6 flex-1">{desc}</p>
      <button type="button" onClick={onClick} className={`${btnClass} py-2.5 px-5 text-sm w-full max-w-xs`}>
        {btn} <ChevronRight size={14} strokeWidth={1.7} />
      </button>
    </div>
  );
}
