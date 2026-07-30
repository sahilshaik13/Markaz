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

export default function LessonPlayerDesktop() {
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
      <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="lesson-player-screen">
        <DashboardHeader />
        <LessonSkeleton />
      </div>
    );
  }

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface-soft" data-testid="lesson-player-screen">
      <DashboardHeader />

      <main className="app-shell flex-grow py-10 sm:py-12">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <h1 className="page-title">
            {lessonTitle || t("lessonTag")}
          </h1>
          <button
            data-testid="back-to-course-btn"
            onClick={goBack}
            className="btn-pill pink py-2.5 px-5 text-sm"
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
            {t("backCourse")}
          </button>
        </div>
        <div className="mb-6">
          <span className="chip green">{moduleChip || t("lessonChipJuz")}</span>
        </div>

        <div className="bg-brand-dark rounded-[1.875em] aspect-video relative overflow-hidden shadow-[0_20px_60px_-30px_rgba(0,0,0,0.4)] mb-6" data-testid="lesson-player">
          {bunnyVideoId ? (
            <BunnyPlayer videoId={bunnyVideoId} title={lessonTitle} fill />
          ) : (
            <>
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="w-20 h-20 bg-brand-green rounded-full flex items-center justify-center text-brand-dark transition-colors duration-200 hover:bg-brand-pink shadow-xl"
            >
              <Play size={32} strokeWidth={2} className="ms-1" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
            <div className="h-1 bg-white/30 rounded-full mb-3 relative">
              <div className="absolute left-0 top-0 bottom-0 bg-brand-green rounded-full w-1/4" />
            </div>
            <div className="flex items-center justify-between text-white text-sm">
              <div className="flex items-center gap-4">
                <Play size={16} strokeWidth={1.8} />
                <Volume2 size={16} strokeWidth={1.8} />
                <span className="text-brand-gray text-xs">00:00 / 15:24</span>
              </div>
              <div className="flex items-center gap-4 text-brand-gray">
                <Settings size={16} strokeWidth={1.8} />
                <Maximize2 size={16} strokeWidth={1.8} />
              </div>
            </div>
          </div>
            </>
          )}
        </div>

        <div className="bg-white rounded-[1.875em] border border-brand-gray-2 p-7 shadow-sm mb-8" data-testid="lesson-materials">
          <h3 className="text-xs font-bold text-brand-dark/60 uppercase tracking-wider mb-3">
            {t("materialsActivities")}
          </h3>
          <div className="flex flex-col">
            {(materials || []).length > 0 ? (
              materials.map((m, idx) => (
                <React.Fragment key={m.id || m.path || idx}>
                  {idx > 0 && <hr className="border-brand-gray-2 my-2" />}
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
                <hr className="border-brand-gray-2 my-2" />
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

        <div className="flex flex-row items-center justify-between gap-4 pb-8 sm:pb-16">
          <button
            data-testid="previous-lesson-btn"
            onClick={goBack}
            className="btn-pill ghost flex-1 py-3.5 text-[15px]"
          >
            {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {t("previousLesson")}
          </button>
          <button
            data-testid="mark-complete-btn"
            onClick={handleMarkComplete}
            disabled={saving}
            className="btn-pill green flex-1 py-3.5 text-[15px] disabled:opacity-60"
          >
            <Check size={16} strokeWidth={2.2} />
            {t("markComplete")}
            {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
      </main>
    </div>
  );
}

function MaterialItem({ icon: Icon, bg, title, sub, href, onClick }) {
  const interactive = Boolean(href || onClick);
  const className =
    "flex items-center justify-between p-4 rounded-2xl hover:bg-brand-surface-soft/60 transition-all duration-500 group w-full text-start";

  const body = (
    <>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-[0.7em] ${bg} text-brand-dark flex items-center justify-center`}>
          <Icon size={20} strokeWidth={1.7} />
        </div>
        <div className="text-start">
          <h4 className="text-[15px] font-medium text-brand-dark">{title}</h4>
          <p className="text-sm text-brand-dark/55 mt-0.5">{sub}</p>
        </div>
      </div>
      <ChevronRight size={16} className="text-brand-dark/40 group-hover:text-brand-dark transition-colors duration-500" />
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

  return (
    <div className={`${className} ${interactive ? "" : "cursor-default"}`}>
      {body}
    </div>
  );
}
