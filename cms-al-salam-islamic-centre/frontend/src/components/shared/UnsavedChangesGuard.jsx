import React, { useCallback } from 'react';
import { UnsavedChangesDialog } from '@/components/shared/UnsavedChangesDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';

/**
 * Drop-in guard for academy builders/editors.
 * `onSaveDraft` / `onPublish` should resolve to a truthy value on success (or null/false to stay).
 */
export function UnsavedChangesGuard({ isDirty, saving = false, onSaveDraft, onPublish }) {
  const saveDraft = useCallback(async () => onSaveDraft?.(), [onSaveDraft]);
  const publish = useCallback(async () => onPublish?.(), [onPublish]);

  const dialog = useUnsavedChangesGuard({
    isDirty,
    saving,
    onSaveDraft: saveDraft,
    onPublish: publish,
  });

  return <UnsavedChangesDialog {...dialog} />;
}
