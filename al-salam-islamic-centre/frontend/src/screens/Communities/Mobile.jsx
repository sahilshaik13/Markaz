import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useSWR, { mutate as globalMutate } from "swr";
import { Users, ArrowRight, Lock } from "lucide-react";
import AuthHeader from "@/components/AuthHeader";
import { AmbientGlows } from "@/components/Decor";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { communityBanner, communityLogo } from "@/lib/artwork";
import { toast } from "sonner";
import { canJoinCommunity } from "@/lib/genderGuardrails";
import { CommunitiesSkeleton } from "@/components/LoadingSkeletons";

export default function CommunitiesMobile() {
  const { user, t, setEnrolledCommunities, enrolledCommunities, refreshMemberships } = useApp();
  const navigate = useNavigate();
  const [localError, setLocalError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const { data, error: loadError, isLoading } = useSWR("communities-list", () => studentApi.communities());
  const rows = data?.communities || [];
  const suggestedIds = data?.suggested_ids || [];
  const error = localError || loadError?.message || "";
  const loading = isLoading && !data;

  const joinedOrOpen = (c) =>
    enrolledCommunities.includes(c.id) || c.membership_status === "joined";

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
        /* local enrolled id is enough */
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
    <div className="page-surface m-page-fill flex flex-col bg-brand-surface-soft" data-testid="communities-screen">
      <AmbientGlows />
      <AuthHeader />
      <main className="m-page relative z-10 w-full px-3 pb-8">
        <h1 className="page-title text-center mb-2">
          Communities
        </h1>
        <p className="m-text-caption text-brand-dark/60 text-center mb-4">
          Suggested for {user.name || "you"} by gender
          {user.is_convert ? " / convert status" : ""}. Opposite-gender communities stay visible but locked.
        </p>
        {error ? <p className="text-xs text-red-600 text-center mb-3">{error}</p> : null}
        {loading ? (
          <CommunitiesSkeleton variant="mobile" />
        ) : (
        <div className="space-y-3" data-testid="community-grid">
          {ordered.map((c) => {
            const gate = canJoinCommunity(user, c);
            const blocked = c.can_join === false || !gate.ok;
            const blockReason = c.join_blocked_reason || gate.reason;
            const joined = joinedOrOpen(c);
            return (
              <article key={c.id} className="bg-white rounded-2xl border border-black/5 overflow-hidden">
                <div className="relative h-28 bg-brand-surface-soft">
                  <img src={communityBanner(c)} alt="" className="w-full h-full object-cover" />
                  {communityLogo(c) ? (
                    <img
                      src={communityLogo(c)}
                      alt=""
                      className="absolute bottom-2 start-2 w-9 h-9 rounded-lg bg-white/90 p-1 shadow"
                    />
                  ) : null}
                </div>
                <div className="p-3">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-green/25 text-[#5a8a12] px-2 py-0.5 rounded-full">
                      {c.gender}
                    </span>
                    {(c.suggested || suggestedIds.includes(c.id)) && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-pink/30 text-[#D65B75] px-2 py-0.5 rounded-full">
                        Suggested
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-brand-dark text-base">{c.name}</h3>
                  <p className="m-text-caption text-brand-dark/60 line-clamp-2 mb-2">{c.description}</p>
                  {blocked && !joined ? (
                    <p className="text-[10px] text-brand-dark/50 mb-2">{blockReason}</p>
                  ) : null}
                  <button
                    data-testid={`join-${c.id}-btn`}
                    disabled={blocked || busyId === c.id}
                    onClick={() => onJoin(c)}
                    title={blockReason || ""}
                    className={`btn-pill w-full ${blocked ? "ghost" : "green"}`}
                  >
                    {blocked ? <Lock size={14} /> : <Users size={14} />}
                    {joined
                      ? "Dashboard"
                      : blocked
                        ? "Restricted"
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
        <button
          data-testid="continue-to-dashboard-btn"
          onClick={() => navigate("/dashboard")}
          className="btn-pill green w-full mt-4"
        >
          <ArrowRight size={16} /> Continue to dashboard
        </button>
      </main>
    </div>
  );
}
