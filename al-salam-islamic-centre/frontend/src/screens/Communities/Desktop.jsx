import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useSWR, { mutate as globalMutate } from "swr";
import { Users, ArrowRight, Lock } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows, CornerLeaf } from "@/components/Decor";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { communityBanner, communityLogo } from "@/lib/artwork";
import { toast } from "sonner";
import { canJoinCommunity } from "@/lib/genderGuardrails";
import { CommunitiesSkeleton } from "@/components/LoadingSkeletons";

const accentStyles = {
  green: {
    joinBg: "bg-brand-green hover:bg-brand-pink",
    border: "border-brand-green/30",
    chipBg: "bg-brand-green/30",
    chipColor: "text-[#7CAF1A]",
  },
  pink: {
    joinBg: "bg-brand-pink hover:bg-brand-green",
    border: "border-brand-pink/50",
    chipBg: "bg-brand-pink/50",
    chipColor: "text-[#D65B75]",
  },
  blue: {
    joinBg: "bg-brand-blue hover:bg-brand-green",
    border: "border-brand-blue/50",
    chipBg: "bg-brand-blue/40",
    chipColor: "text-[#4A8E99]",
  },
  orange: {
    joinBg: "bg-brand-peach hover:bg-brand-green",
    border: "border-brand-peach/50",
    chipBg: "bg-brand-peach/40",
    chipColor: "text-[#D68B6B]",
  },
};

function mapAccent(color) {
  if (color === "pink") return "pink";
  if (color === "blue" || color === "teal") return "blue";
  if (color === "orange") return "orange";
  return "green";
}

export default function CommunitiesDesktop() {
  const { user, t, setEnrolledCommunities, enrolledCommunities, refreshMemberships } = useApp();
  const navigate = useNavigate();
  const [localError, setLocalError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const { data, error: loadError, isLoading } = useSWR("communities-list", () => studentApi.communities());
  const rows = data?.communities || [];
  const suggestedIds = data?.suggested_ids || [];
  const error = localError || loadError?.message || "";
  const loading = isLoading && !data;

  function joinedOrOpen(c) {
    return (
      enrolledCommunities.includes(c.id) ||
      c.membership_status === "joined"
    );
  }

  const suggested = rows.filter((c) => suggestedIds.includes(c.id) || c.suggested);
  const rest = rows.filter((c) => !suggestedIds.includes(c.id) && !c.suggested);
  const ordered = [...suggested, ...rest];

  const onJoin = async (c) => {
    if (joinedOrOpen(c)) {
      navigate("/dashboard");
      return;
    }
    const gate = canJoinCommunity(user, c);
    if (c.can_join === false || !gate.ok) {
      setLocalError(c.join_blocked_reason || gate.reason || "This community is restricted for your profile.");
      return;
    }
    setBusyId(c.id);
    setLocalError("");
    try {
      await studentApi.joinCommunity(c.id);
      studentApi.trackClick({
        event: "join_community",
        target_type: "community",
        target_id: c.id,
        path: window.location.pathname,
      });
      setEnrolledCommunities((prev) => (prev.includes(c.id) ? prev : [...prev, c.id]));
      try {
        await refreshMemberships();
      } catch {
        /* local enrolled id is enough for dashboard */
      }
      await Promise.all([
        globalMutate("communities-list"),
        globalMutate((key) => Array.isArray(key) && key[0] === "student-dashboard"),
      ]);
      toast.success(`Joined ${c.name}`);
      navigate("/dashboard");
    } catch (err) {
      const msg = err?.message || "Could not join community";
      setLocalError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="communities-screen">
      <AmbientGlows />
      <CornerLeaf position="top-right" />
      <AuthHeader />

      <main className="app-shell flex-grow py-10 sm:py-12 relative z-10">
        <h1 className="page-title text-center mb-3">
          Communities
        </h1>
        <p className="text-center text-brand-dark/60 mb-10 max-w-xl mx-auto">
          Suggested for {user.name || "you"} based on gender
          {user.is_convert ? " and convert status" : ""}. You can see all communities; join follows guardrails.
        </p>
        {error ? <p className="text-center text-red-600 mb-6">{error}</p> : null}

        {loading ? (
          <CommunitiesSkeleton />
        ) : (
        <div className="grid grid-cols-2 gap-6 stagger" data-testid="community-grid">
          {ordered.map((c) => {
            const a = accentStyles[mapAccent(c.color)] || accentStyles.green;
            const blocked = c.can_join === false || !canJoinCommunity(user, c).ok;
            const blockReason = c.join_blocked_reason || canJoinCommunity(user, c).reason;
            const joined = joinedOrOpen(c);
            const banner = communityBanner(c);
            const logo = communityLogo(c);
            return (
              <article
                key={c.id}
                className={`bg-white rounded-[1.5em] overflow-hidden border ${a.border} shadow-sm flex flex-col`}
              >
                <div className="relative h-36 bg-brand-surface-soft overflow-hidden">
                  <img src={banner} alt="" className="w-full h-full object-cover object-center" />
                  {logo ? (
                    <img
                      src={logo}
                      alt=""
                      className="absolute bottom-3 start-3 w-12 h-12 rounded-xl bg-white/90 p-1.5 shadow"
                    />
                  ) : null}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className={`inline-block ${a.chipBg} ${a.chipColor} text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider`}>
                      {c.gender}
                    </span>
                    {(c.suggested || suggestedIds.includes(c.id)) && (
                      <span className="inline-block bg-brand-green/25 text-[#5a8a12] text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                        Suggested
                      </span>
                    )}
                    {c.for_converts ? (
                      <span className="inline-block bg-brand-peach/40 text-[#b86a4a] text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                        Converts
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-xl font-bold text-brand-dark leading-tight">{c.name}</h3>
                  <p className="text-sm text-brand-dark/60 mt-1 mb-4 line-clamp-2 flex-1">{c.description}</p>
                  <p className="text-xs text-brand-dark/45 mb-4">
                    {c.courses_count || 0} courses · {c.language}
                  </p>
                  <button
                    data-testid={`join-${c.id}-btn`}
                    disabled={blocked || busyId === c.id}
                    onClick={() => onJoin(c)}
                    className={`w-full ${blocked ? "bg-gray-100 text-brand-dark/40" : a.joinBg} text-brand-dark font-medium py-3 px-4 rounded-full flex items-center justify-center gap-2 transition-all`}
                    title={blockReason || ""}
                  >
                    {blocked ? <Lock size={15} /> : <Users size={15} />}
                    {joined
                      ? "Open dashboard"
                      : blocked
                        ? blockReason || "Restricted"
                        : busyId === c.id
                          ? "…"
                          : t("joinCommunity")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        )}

        <div className="mt-12 flex justify-center">
          <button
            data-testid="continue-to-dashboard-btn"
            onClick={() => navigate("/dashboard")}
            className="btn-pill green px-10 py-4 text-[15px]"
          >
            <ArrowRight size={18} strokeWidth={1.7} /> Continue to dashboard
          </button>
        </div>
      </main>
    </div>
  );
}
