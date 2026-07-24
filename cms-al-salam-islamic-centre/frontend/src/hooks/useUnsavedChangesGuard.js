import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { UNSAFE_NavigationContext as NavigationContext } from 'react-router-dom';

/**
 * Blocks in-app navigations while `when` is true (works with BrowserRouter).
 * Returns a blocker object compatible with the UnsavedChangesDialog flow.
 */
export function useNavigationBlocker(when) {
  const { navigator } = useContext(NavigationContext);
  const [blocker, setBlocker] = useState({ state: 'unblocked' });
  const whenRef = useRef(when);
  const ignoreNextRef = useRef(false);

  useEffect(() => {
    whenRef.current = when;
    if (!when) {
      setBlocker({ state: 'unblocked' });
    }
  }, [when]);

  // Keep ref in sync during render so programmatic saves + navigate work after flushSync.
  whenRef.current = when;

  useEffect(() => {
    if (!navigator) return undefined;

    const push = navigator.push.bind(navigator);
    const replace = navigator.replace.bind(navigator);
    const go = navigator.go.bind(navigator);

    const retryNav = (fn) => {
      ignoreNextRef.current = true;
      setBlocker({ state: 'unblocked' });
      fn();
    };

    const maybeBlock = (retry) => {
      if (ignoreNextRef.current) {
        ignoreNextRef.current = false;
        retry();
        return;
      }
      if (!whenRef.current) {
        retry();
        return;
      }
      setBlocker({
        state: 'blocked',
        proceed: () => retryNav(retry),
        reset: () => setBlocker({ state: 'unblocked' }),
      });
    };

    navigator.push = (...args) => maybeBlock(() => push(...args));
    navigator.replace = (...args) => maybeBlock(() => replace(...args));
    navigator.go = (...args) => maybeBlock(() => go(...args));

    return () => {
      navigator.push = push;
      navigator.replace = replace;
      navigator.go = go;
    };
  }, [navigator]);

  return blocker;
}

/**
 * Browser tab close / refresh warning while dirty.
 */
export function useBeforeUnloadGuard(when) {
  useEffect(() => {
    if (!when) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [when]);
}

/**
 * Full unsaved-changes guard: blocks SPA nav + tab close, exposes dialog handlers.
 *
 * @param {{ isDirty: boolean, saving?: boolean, onSaveDraft: () => Promise<unknown>, onPublish: () => Promise<unknown> }} options
 */
export function useUnsavedChangesGuard({ isDirty, saving = false, onSaveDraft, onPublish }) {
  const active = Boolean(isDirty && !saving);
  const blocker = useNavigationBlocker(active);
  useBeforeUnloadGuard(active);

  const [busyAction, setBusyAction] = useState(null);
  const open = blocker.state === 'blocked';

  const runAndProceed = useCallback(
    async (action, fn) => {
      if (busyAction) return;
      setBusyAction(action);
      try {
        const result = await fn();
        if (result === false || result == null) return;
        blocker.proceed?.();
      } finally {
        setBusyAction(null);
      }
    },
    [blocker, busyAction]
  );

  const handleSaveDraft = useCallback(
    () => runAndProceed('draft', onSaveDraft),
    [onSaveDraft, runAndProceed]
  );

  const handlePublish = useCallback(
    () => runAndProceed('publish', onPublish),
    [onPublish, runAndProceed]
  );

  const handleDiscard = useCallback(() => {
    if (busyAction) return;
    blocker.proceed?.();
  }, [blocker, busyAction]);

  const handleStay = useCallback(() => {
    if (busyAction) return;
    blocker.reset?.();
  }, [blocker, busyAction]);

  return {
    open,
    busyAction,
    confirming: Boolean(busyAction) || saving,
    onSaveDraft: handleSaveDraft,
    onPublish: handlePublish,
    onDiscard: handleDiscard,
    onStay: handleStay,
    onOpenChange: (next) => {
      if (!next) handleStay();
    },
  };
}
