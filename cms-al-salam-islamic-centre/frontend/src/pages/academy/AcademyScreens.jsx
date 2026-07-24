import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Adaptive } from '@/components/shared/Adaptive';
import OverviewDesktop from '@/components/desktop/academy/OverviewDesktop';
import OverviewMobile from '@/components/mobile/academy/OverviewMobile';
import CommunitiesDesktop from '@/components/desktop/academy/CommunitiesDesktop';
import CommunitiesMobile from '@/components/mobile/academy/CommunitiesMobile';
import CommunityDetailDesktop from '@/components/desktop/academy/CommunityDetailDesktop';
import CommunityDetailMobile from '@/components/mobile/academy/CommunityDetailMobile';
import CommunityBuilderDesktop from '@/components/desktop/academy/CommunityBuilderDesktop';
import CommunityBuilderMobile from '@/components/mobile/academy/CommunityBuilderMobile';
import CourseListDesktop from '@/components/desktop/academy/CourseListDesktop';
import CourseListMobile from '@/components/mobile/academy/CourseListMobile';
import CourseDetailDesktop from '@/components/desktop/academy/CourseDetailDesktop';
import CourseDetailMobile from '@/components/mobile/academy/CourseDetailMobile';
import CourseBuilderDesktop from '@/components/desktop/academy/CourseBuilderDesktop';
import CourseBuilderMobile from '@/components/mobile/academy/CourseBuilderMobile';
import ChapterDetailDesktop from '@/components/desktop/academy/ChapterDetailDesktop';
import ChapterDetailMobile from '@/components/mobile/academy/ChapterDetailMobile';
import ChapterBuilderDesktop from '@/components/desktop/academy/ChapterBuilderDesktop';
import ChapterBuilderMobile from '@/components/mobile/academy/ChapterBuilderMobile';
import LessonEditorDesktop from '@/components/desktop/academy/LessonEditorDesktop';
import LessonEditorMobile from '@/components/mobile/academy/LessonEditorMobile';
import LessonBuilderDesktop from '@/components/desktop/academy/LessonBuilderDesktop';
import LessonBuilderMobile from '@/components/mobile/academy/LessonBuilderMobile';
import MediaPickerPage from '@/components/desktop/academy/MediaPickerPage';

export const OverviewPage = () => (
  <Adaptive desktop={<OverviewDesktop />} mobile={<OverviewMobile />} />
);

export const CommunitiesPage = () => (
  <Adaptive desktop={<CommunitiesDesktop />} mobile={<CommunitiesMobile />} />
);

export const CommunityDetailPage = () => (
  <Adaptive desktop={<CommunityDetailDesktop />} mobile={<CommunityDetailMobile />} />
);

export const CommunityBuilderPage = () => (
  <Adaptive desktop={<CommunityBuilderDesktop />} mobile={<CommunityBuilderMobile />} />
);

export const CommunityEditorPage = () => {
  const { communityId } = useParams();
  return <Navigate to={`/academy/communities/${communityId}/builder`} replace />;
};

export const CourseEditorPage = () => {
  const { communityId, courseId } = useParams();
  return (
    <Navigate
      to={`/academy/communities/${communityId}/courses/${courseId}/builder`}
      replace
    />
  );
};

export const ChapterEditorPage = () => {
  const { communityId, courseId, chapterId } = useParams();
  return (
    <Navigate
      to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}/builder`}
      replace
    />
  );
};

export const CourseListPage = () => (
  <Adaptive desktop={<CourseListDesktop />} mobile={<CourseListMobile />} />
);

export const CourseDetailPage = () => (
  <Adaptive desktop={<CourseDetailDesktop />} mobile={<CourseDetailMobile />} />
);

export const CourseBuilderPage = () => (
  <Adaptive desktop={<CourseBuilderDesktop />} mobile={<CourseBuilderMobile />} />
);

export const ChapterDetailPage = () => (
  <Adaptive desktop={<ChapterDetailDesktop />} mobile={<ChapterDetailMobile />} />
);

export const ChapterBuilderPage = () => (
  <Adaptive desktop={<ChapterBuilderDesktop />} mobile={<ChapterBuilderMobile />} />
);

export const LessonEditorPage = () => (
  <Adaptive desktop={<LessonEditorDesktop />} mobile={<LessonEditorMobile />} />
);

export const LessonBuilderPage = () => (
  <Adaptive desktop={<LessonBuilderDesktop />} mobile={<LessonBuilderMobile />} />
);

export const MediaPickerRoutePage = () => <MediaPickerPage />;
