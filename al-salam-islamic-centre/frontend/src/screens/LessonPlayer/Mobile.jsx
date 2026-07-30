import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Volume2,
  Maximize2,
  Settings,
  FileText,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import BunnyPlayer from "@/components/BunnyPlayer";
import { LessonSkeleton } from "@/components/LoadingSkeletons";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { useLessonScreen } from "@/hooks/useLessonScreen";
import { toast } from "sonner";

export default function LessonPlayerMobile() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();
  const { t, lang, isRTL } = useApp();
  const { markLessonComplete, canAccessLesson, hydrateCourseUnlock } = useProgress();
  const { lessonTitle, moduleChip, materialTitle, materialSub, materials, loading, bunnyVideoId, attachedAssessment } = useLessonScreen(
    id,
    lessonId,
    lang
  );
  const [playing, setPlaying] = useState(false);
  const [saving, setSaving] = useState(false);

  const goBack = () => navigate(`/course/${id}`);

  useEffect(() => {
    if (id) hydrateCourseUnlock?.(id);
  }, [id, hydrateCourseUnlock]);

  useEffect(() => {
    if (loading) return;
    if (lessonId && !canAccessLesson(id, lessonId)) {
      toast.message(t("lessonLockedToast"));
      navigate(`/course/${id}`, { replace: true });
    }
  }, [id, lessonId, canAccessLesson, navigate, t, loading]);

  const handleMarkComplete = async () => {
    if (!lessonId || saving) return;
    setSaving(true);
    try {
      await markLessonComplete(id, lessonId);
      toast.success(t("lessonCompleteToast"));
      goBack();
    } catch (err) {
      toast.error(err?.message || t("lessonLockedToast"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-surface bg-brand-surface-soft" data-testid="lesson-player-screen">
        <DashboardHeader />
        <main className="m-page w-full">
          <LessonSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="page-surface bg-brand-surface-soft" data-testid="lesson-player-screen">
      <DashboardHeader />

      <main className="m-page w-full">
        <div className="m-stack mb-3">
          <h1 className="page-title">
            {lessonTitle || t("lessonTag")}
          </h1>
          <button
            data-testid="back-to-course-btn"
            onClick={goBack}
            className="btn-pill pink py-2 px-4 text-xs w-full"
          >
            <ArrowLeft size={13} strokeWidth={1.8} />
            {t("backCourse")}
          </button>
        </div>
        <div className="mb-4">
          <span className="chip green text-xs">{moduleChip || t("lessonChipJuz")}</span>
        </div>

        <div className="bg-brand-dark rounded-[1.25em] aspect-video relative overflow-hidden shadow-[0_16px_48px_-24px_rgba(0,0,0,0.4)] mb-4" data-testid="lesson-player">
          {bunnyVideoId ? (
            <BunnyPlayer videoId={bunnyVideoId} title={lessonTitle} fill />
          ) : (
            <>
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="w-14 h-14 bg-brand-green rounded-full flex items-center justify-center text-brand-dark shadow-xl"
            >
              <Play size={24} strokeWidth={2} className="ms-0.5" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
            <div className="h-0.5 bg-white/30 rounded-full mb-2 relative">
              <div className="absolute left-0 top-0 bottom-0 bg-brand-green rounded-full w-1/4" />
            </div>
            <div className="flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-3">
                <Play size={14} strokeWidth={1.8} />
                <Volume2 size={14} strokeWidth={1.8} />
                <span className="text-brand-gray text-[10px]">00:00 / 15:24</span>
              </div>
              <div className="flex items-center gap-3 text-brand-gray">
                <Settings size={14} strokeWidth={1.8} />
                <Maximize2 size={14} strokeWidth={1.8} />
              </div>
            </div>
          </div>
            </>
          )}
        </div>

        <div className="bg-white rounded-[1.25em] border border-brand-gray-2 p-4 shadow-sm mb-5" data-testid="lesson-materials">
          <h3 className="text-[10px] font-bold text-brand-dark/60 uppercase tracking-wider mb-2">
            {t("materialsActivities")}
          </h3>
          <div className="flex flex-col">
            {(materials || []).length > 0 ? (
              materials.map((m, idx) => (
                <React.Fragment key={m.id || m.path || idx}>
                  {idx > 0 && <hr className="border-brand-gray-2 my-1.5" />}
                  <MaterialItem
                    icon={FileText}
                    bg="bg-brand-green"
                    title={m.name || materialTitle}
                    sub={m.size_label || m.format || materialSub}
                    href={m.url}
                  />
                </React.Fragment>
              ))
            ) : (
              <MaterialItem icon={FileText} bg="bg-brand-green" title={materialTitle} sub={materialSub} />
            )}
            {attachedAssessment && (
              <>
                <hr className="border-brand-gray-2 my-1.5" />
                <MaterialItem
                  icon={HelpCircle}
                  bg="bg-brand-pink"
                  title={attachedAssessment.title || t("attachedTest")}
                  sub={t("attachedTestSub", { count: attachedAssessment.questionCount })}
                  onClick={() => navigate(`/course/${id}/test/${attachedAssessment.id}`)}
                />
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 pb-10">
          <button
            data-testid="previous-lesson-btn"
            onClick={goBack}
            className="btn-pill ghost py-2.5 text-sm w-full"
          >
            {isRTL ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            {t("previousLesson")}
          </button>
          <button
            data-testid="mark-complete-btn"
            onClick={handleMarkComplete}
            disabled={saving}
            className="btn-pill green py-2.5 text-sm w-full disabled:opacity-60"
          >
            <Check size={14} strokeWidth={2.2} />
            {t("markComplete")}
            {isRTL ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </main>
    </div>
  );
}

function MaterialItem({ icon: Icon, bg, title, sub, href, onClick }) {
  const className =
    "flex items-center justify-between p-3 rounded-xl hover:bg-brand-surface-soft/60 transition-all duration-500 group w-full text-start";

  const body = (
    <>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-[0.6em] ${bg} text-brand-dark flex items-center justify-center`}>
          <Icon size={18} strokeWidth={1.7} />
        </div>
        <div className="text-start">
          <h4 className="text-sm font-medium text-brand-dark">{title}</h4>
          <p className="text-xs text-brand-dark/55 mt-0.5">{sub}</p>
        </div>
      </div>
      <ChevronRight size={14} className="text-brand-dark/40 group-hover:text-brand-dark transition-colors duration-500" />
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {body}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {body}
      </button>
    );
  }

  return <div className={className}>{body}</div>;
}
