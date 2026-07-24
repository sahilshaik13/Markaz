import { Navigate, useParams } from 'react-router-dom';

/** Legacy /edit URLs redirect to the unified manage (builder) page. */
export function useCommunityEditor(communityId) {
  return { redirect: communityId };
}

export function CommunityEditorRedirect() {
  const { communityId } = useParams();
  return <Navigate to={`/academy/communities/${communityId}/builder`} replace />;
}
