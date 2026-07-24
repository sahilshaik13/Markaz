import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Heart, Globe, ChevronDown, PlayCircle, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { communityBanner } from "@/lib/artwork";
import { studentApi } from "@/lib/studentApi";

const accentMap = {
  green: {
    iconBg: "bg-[#DAECB8]",
    chipBg: "bg-[#DAECB8]",
    barFill: "bg-[#DAECB8]",
    btn: "btn-pill green",
  },
  pink: {
    iconBg: "bg-[#FAD8DF]",
    chipBg: "bg-[#FAD8DF]",
    barFill: "bg-[#FAD8DF]",
    btn: "btn-pill pink",
  },
  blue: {
    iconBg: "bg-[#AEDBE1]",
    chipBg: "bg-[#AEDBE1]",
    barFill: "bg-[#AEDBE1]",
    btn: "btn-pill blue",
  },
  peach: {
    iconBg: "bg-[#F6D6C8]",
    chipBg: "bg-[#F6D6C8]",
    barFill: "bg-[#F6D6C8]",
    btn: "btn-pill peach",
  },
  neutral: {
    iconBg: "bg-[#E9EBF2]",
    chipBg: "bg-[#E9EBF2]",
    barFill: "bg-[#E9EBF2]",
    btn: "btn-pill ghost",
  },
};

const courseAccents = {
  green: { iconBg: "bg-brand-green", barFill: "bg-brand-green", btn: "btn-pill green" },
  pink: { iconBg: "bg-brand-pink", barFill: "bg-brand-pink", btn: "btn-pill pink" },
  blue: { iconBg: "bg-brand-blue", barFill: "bg-brand-blue", btn: "btn-pill blue" },
  peach: { iconBg: "bg-brand-peach", barFill: "bg-brand-peach", btn: "btn-pill peach" },
};

const iconMap = {
  "book-open": BookOpen,
  heart: Heart,
  globe: Globe,
  arabic: null,
  book: BookOpen,
  mosque: BookOpen,
};

export default function DashboardCommunityCard({ community, expanded, onToggle, variant = "desktop" }) {
  const navigate = useNavigate();
  const { t, l } = useApp();
  const { getCourseProgress, getContinueTarget, hasStartedCourse, markCourseStarted } = useProgress();

  const accent = accentMap[community.accent] ?? accentMap.neutral;
  const Icon = iconMap[community.icon];
  const courses = community.courses || [];
  const banner = communityBanner(community.raw || community);
  const isMobile = variant === "mobile";

  return (
    <div
      data-testid={`community-card-${community.id}`}
      className={`bg-white border border-gray-100 shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-md ${
        isMobile ? "rounded-2xl" : "rounded-[1.5em]"
      }`}
    >
      <button
        type="button"
        data-testid={`community-toggle-${community.id}`}
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full text-start flex flex-col"
      >
        <div className={`relative w-full overflow-hidden bg-brand-surface-soft ${isMobile ? "h-24" : "h-32"}`}>
          <img src={banner} alt="" className="w-full h-full object-cover" />
          <div
            className={`absolute bottom-2 start-2 ${accent.iconBg} text-brand-dark flex items-center justify-center shadow-sm ${
              isMobile ? "w-9 h-9 rounded-lg" : "w-12 h-12 rounded-xl"
            }`}
          >
            {community.icon === "arabic" ? (
              <span className={`font-arabic ${isMobile ? "text-sm" : "text-lg"}`}>الله</span>
            ) : Icon ? (
              <Icon size={isMobile ? 16 : 22} strokeWidth={1.5} />
            ) : (
              <BookOpen size={isMobile ? 16 : 22} strokeWidth={1.5} />
            )}
          </div>
          <ChevronDown
            size={isMobile ? 14 : 18}
            strokeWidth={1.5}
            className={`absolute top-2 end-2 text-brand-dark/50 bg-white/80 rounded-full p-0.5 transition-transform duration-500 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>

        <div className={`flex flex-col ${isMobile ? "p-3" : "p-5"}`}>
          <span
            className={`inline-block self-start ${accent.chipBg} text-brand-dark font-bold uppercase tracking-wider rounded-full ${
              isMobile ? "px-1.5 py-0.5 text-[8px] mb-1" : "px-2.5 py-1 text-[10px] mb-2"
            }`}
          >
            {t("communityLabel")}
          </span>
          <h3 className={`section-title leading-snug ${isMobile ? "text-sm" : ""}`}>
            {l(community, "title")}
          </h3>
          {(community.raw?.gender || community.gender) && (
            <p className={`mt-1 text-brand-dark/45 ${isMobile ? "text-[10px]" : "text-xs"}`}>
              {community.raw?.gender || community.gender}
            </p>
          )}
          <div
            className={`pt-3 flex items-center gap-1.5 text-brand-dark/50 ${
              isMobile ? "text-[10px]" : "text-xs"
            }`}
          >
            <Users size={isMobile ? 12 : 14} strokeWidth={1.6} />
            <span>
              {courses.length} {t("activeCourses")}
            </span>
          </div>
        </div>
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
        aria-hidden={!expanded}
      >
        <div className={`overflow-hidden min-h-0 ${expanded ? "" : "pointer-events-none"}`}>
          <div
            data-testid={`community-courses-${community.id}`}
            data-open={expanded}
            className={`border-t border-gray-100 bg-brand-surface/90 ${isMobile ? "px-2.5 pb-2.5 pt-2" : "px-4 pb-4 pt-3"}`}
          >
            {courses.length === 0 ? (
              <p className={`text-brand-dark/50 ${isMobile ? "text-[10px] px-1 py-2" : "text-xs px-1 py-3"}`}>
                No courses yet
              </p>
            ) : (
              <div className="space-y-2">
                {courses.map((course, index) => {
                  const courseAccent = courseAccents[course.accent] ?? courseAccents.green;
                  const progress = getCourseProgress(course.id);
                  const next = getContinueTarget(course.id);
                  const CourseIcon = iconMap[course.icon] ?? BookOpen;
                  const started = hasStartedCourse(course.id);
                  const openCourse = () => {
                    const event = started ? "resume_course" : "start_course";
                    studentApi.trackClick({
                      event,
                      target_type: "course",
                      target_id: course.id,
                      path: window.location.pathname,
                      meta: { community_id: community.id },
                    });
                    if (!started) markCourseStarted(course.id);
                    navigate(`/course/${course.id}`);
                  };

                  return (
                    <div
                      key={course.id}
                      data-testid={`community-course-${community.id}-${course.id}`}
                      className={`bg-white border border-brand-gray-2/80 rounded-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isMobile ? "p-2.5" : "p-3"
                      } ${expanded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
                      style={{
                        transitionDelay: expanded ? `${80 + index * 70}ms` : "0ms",
                      }}
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`${isMobile ? "w-8 h-8 rounded-lg" : "w-10 h-10 rounded-lg"} ${
                            courseAccent.iconBg
                          } flex items-center justify-center shrink-0 text-brand-dark`}
                        >
                          {course.icon === "arabic" ? (
                            <span className="font-arabic font-bold text-sm">الله</span>
                          ) : (
                            <CourseIcon size={isMobile ? 14 : 16} strokeWidth={1.6} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className={`font-bold text-brand-dark leading-tight ${isMobile ? "text-xs" : "text-sm"}`}>
                            {l(course, "title")}
                          </h4>
                          {next?.title && (
                            <p className={`text-brand-dark/50 line-clamp-1 ${isMobile ? "text-[10px]" : "text-xs"}`}>
                              {t("nextTitle", { title: next.title })}
                            </p>
                          )}
                          <div
                            className={`w-full bg-brand-gray-2 rounded-full overflow-hidden mt-1.5 ${
                              isMobile ? "h-1" : "h-1.5"
                            }`}
                          >
                            <div
                              className={`${courseAccent.barFill} h-full rounded-full`}
                              style={{ width: `${progress?.percent ?? 0}%` }}
                            />
                          </div>
                          <button
                            type="button"
                            data-testid={`resume-course-${community.id}-${course.id}-btn`}
                            onClick={openCourse}
                            className={`${courseAccent.btn} w-full mt-2 ${isMobile ? "py-1.5 text-[11px]" : "py-2 text-xs"}`}
                          >
                            <PlayCircle size={isMobile ? 12 : 14} strokeWidth={1.7} />{" "}
                            {started ? t("resumeCourse") : t("startCourse")}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
