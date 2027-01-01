/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { AuthGateView } from './components/AuthGateView';
import { CapsuleDetailModal } from './components/CapsuleDetailModal';
import { CreateCapsuleView } from './components/CreateCapsuleView';
import { DashboardView } from './components/DashboardView';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import type {
  AppView,
  CapsuleCategory,
  CapsuleDraft,
  CapsuleRecord,
  CapsuleValidationErrors,
} from './types/capsule';
import {
  ApiClientError,
  createCapsule,
  deleteCapsule,
  fetchCapsuleById,
  fetchCapsules,
} from './utils/capsuleApi';

const REFETCH_COOLDOWN_MS = 5000;

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<CapsuleCategory>('Personal Growth');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [capsules, setCapsules] = useState<CapsuleRecord[]>([]);
  const [isLoadingCapsules, setIsLoadingCapsules] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<CapsuleValidationErrors | undefined>(
    undefined,
  );

  const [activeCapsuleId, setActiveCapsuleId] = useState<string | null>(null);
  const [activeDetail, setActiveDetail] = useState<CapsuleRecord | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [capsulePendingDelete, setCapsulePendingDelete] = useState<CapsuleRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Synced exclusively to PostgreSQL NOW() for accurate countdown display
  const serverOffsetRef = useRef(0);
  const [syncedNowMs, setSyncedNowMs] = useState(() => Date.now());
  const [notice, setNotice] = useState<string | null>(null);

  const previousStatusesRef = useRef<Map<string, 'locked' | 'unlocked'>>(new Map());
  const lastRefetchAttemptRef = useRef<Map<string, number>>(new Map());

  const syncServerClock = useCallback((serverTimeIso: string) => {
    const serverMs = Date.parse(serverTimeIso);
    if (!Number.isNaN(serverMs)) {
      const offset = serverMs - Date.now();
      serverOffsetRef.current = offset;
      setSyncedNowMs(Date.now() + offset);
    }
  }, []);

  const loadCapsules = useCallback(
    async (silent = false) => {
      if (!silent) {
        setIsLoadingCapsules(true);
        setLoadError(null);
      }
      try {
        const result = await fetchCapsules('all');
        syncServerClock(result.serverTime);

        // Announce capsules that transitioned from locked to unlocked on the server
        const prevMap = previousStatusesRef.current;
        if (prevMap.size > 0) {
          const newlyUnlocked = result.capsules.find(
            (item) => prevMap.get(item.id) === 'locked' && item.status === 'unlocked',
          );
          if (newlyUnlocked) {
            setNotice(`"${newlyUnlocked.title}" is now unlocked and ready to read.`);
          }
        }

        const nextMap = new Map<string, 'locked' | 'unlocked'>();
        for (const item of result.capsules) {
          nextMap.set(item.id, item.status);
          if (item.status === 'unlocked') {
            lastRefetchAttemptRef.current.delete(item.id);
          }
        }
        previousStatusesRef.current = nextMap;
        setCapsules(result.capsules);
      } catch (error) {
        console.error('Failed to load capsules:', error);
        if (!silent) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load your capsules right now.',
          );
        }
      } finally {
        if (!silent) {
          setIsLoadingCapsules(false);
        }
      }
    },
    [syncServerClock],
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthError(null);
        void loadCapsules(false);
      } else {
        setCapsules([]);
        setActiveCapsuleId(null);
        setActiveDetail(null);
        setCapsulePendingDelete(null);
        setLoadError(null);
        previousStatusesRef.current.clear();
        lastRefetchAttemptRef.current.clear();
      }
    });
    return () => unsubscribe();
  }, [loadCapsules]);

  // 1-second local countdown tick anchored to server offset (zero API traffic)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSyncedNowMs(Date.now() + serverOffsetRef.current);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Handle browser tab inactivity and resume cleanly
  useEffect(() => {
    const handleResume = () => {
      if (document.visibilityState === 'hidden') {
        return;
      }
      const nextSynced = Date.now() + serverOffsetRef.current;
      setSyncedNowMs(nextSynced);
      if (user) {
        const hasDueLocked = capsules.some(
          (item) => item.status === 'locked' && Date.parse(item.unlockAt) <= nextSynced,
        );
        if (hasDueLocked) {
          void loadCapsules(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    return () => {
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, [user, capsules, loadCapsules]);

  // Re-fetch from server ONLY when a locked capsule reaches zero (with cooldown)
  useEffect(() => {
    if (!user) return;
    const realNow = Date.now();
    const dueLocked = capsules.find((item) => {
      if (item.status !== 'locked') return false;
      if (Date.parse(item.unlockAt) > syncedNowMs) return false;
      const lastAttempt = lastRefetchAttemptRef.current.get(item.id) ?? 0;
      return realNow - lastAttempt >= REFETCH_COOLDOWN_MS;
    });

    if (dueLocked) {
      lastRefetchAttemptRef.current.set(dueLocked.id, realNow);
      void loadCapsules(true);
    }
  }, [capsules, syncedNowMs, user, loadCapsules]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const loadCapsuleDetail = useCallback(
    async (capsuleId: string) => {
      setIsLoadingDetail(true);
      setDetailError(null);
      try {
        const result = await fetchCapsuleById(capsuleId);
        syncServerClock(result.serverTime);
        setActiveDetail(result.capsule);
        setCapsules((prev) =>
          prev.map((item) => (item.id === result.capsule.id ? result.capsule : item)),
        );
        previousStatusesRef.current.set(result.capsule.id, result.capsule.status);
      } catch (error) {
        console.error('Failed to load capsule detail:', error);
        setDetailError(
          error instanceof Error ? error.message : 'Unable to retrieve capsule details right now.',
        );
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [syncServerClock],
  );

  const handleOpenCapsule = (capsule: CapsuleRecord) => {
    setActiveCapsuleId(capsule.id);
    setActiveDetail(capsule);
    void loadCapsuleDetail(capsule.id);
  };

  const handleCloseDetail = () => {
    setActiveCapsuleId(null);
    setActiveDetail(null);
    setDetailError(null);
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Google sign-in failed:', error);
      setAuthError('Sign-in was cancelled or could not be completed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setNotice('You have signed out of your vault.');
      setActiveView('home');
    } catch (error) {
      console.error('Sign-out failed:', error);
    }
  };

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    setSaveError(null);
    setServerFieldErrors(undefined);

    if (sectionId) {
      window.setTimeout(() => {
        const element = document.getElementById(sectionId);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateCapsule = (category?: CapsuleCategory) => {
    if (category) {
      setSelectedCategory(category);
    }
    handleNavigate('create');
  };

  const handleSaveCapsule = async (draft: CapsuleDraft) => {
    setIsSaving(true);
    setSaveError(null);
    setServerFieldErrors(undefined);
    try {
      const result = await createCapsule(draft);
      syncServerClock(result.serverTime);
      previousStatusesRef.current.set(result.capsule.id, result.capsule.status);
      setCapsules((prev) => [result.capsule, ...prev]);
      setNotice(`"${result.capsule.title}" has been sealed in your vault.`);
      handleNavigate('capsules');
    } catch (error) {
      console.error('Failed to save capsule:', error);
      if (error instanceof ApiClientError && error.details) {
        setServerFieldErrors(error.details);
      }
      setSaveError(
        error instanceof Error ? error.message : 'Unable to save your capsule. Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setIsDeleting(true);
    setDeleteError(null);
    const target = capsules.find((item) => item.id === id);
    try {
      await deleteCapsule(id);
      previousStatusesRef.current.delete(id);
      lastRefetchAttemptRef.current.delete(id);
      setCapsules((prev) => prev.filter((item) => item.id !== id));
      if (activeCapsuleId === id) {
        handleCloseDetail();
      }
      setCapsulePendingDelete(null);
      if (target) {
        setNotice(`"${target.title}" was deleted.`);
      }
    } catch (error) {
      console.error('Failed to delete capsule:', error);
      setDeleteError(
        error instanceof Error ? error.message : 'Unable to delete this capsule. Please try again.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const activeCapsule =
    activeDetail && activeDetail.id === activeCapsuleId
      ? activeDetail
      : activeCapsuleId
        ? capsules.find((item) => item.id === activeCapsuleId) ?? null
        : null;

  return (
    <div className="flex min-h-screen flex-col text-[var(--color-ink-primary)]">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <div className="flex-1">
        {activeView === 'home' && (
          <LandingPage
            onCreateCapsule={handleCreateCapsule}
            onExploreHowItWorks={() => handleNavigate('home', 'how-it-works')}
            onOpenVault={() => handleNavigate('capsules')}
          />
        )}

        {activeView !== 'home' && !authReady && (
          <main className="mx-auto max-w-[1200px] px-6 py-24 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2
              className="w-6 h-6 animate-spin text-[var(--color-accent-gold)]"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--color-ink-secondary)]">Opening your vault…</p>
          </main>
        )}

        {activeView === 'capsules' && authReady && !user && (
          <AuthGateView
            heading="Sign in to open your vault"
            description="Sign in with your Google account to view your saved capsules, track live countdowns, and unlock past letters securely."
            isSigningIn={isSigningIn}
            error={authError}
            onSignIn={() => void handleSignIn()}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeView === 'create' && authReady && !user && (
          <AuthGateView
            heading="Sign in to seal a capsule"
            description="Sign in with your Google account so your future letters are stored privately and stay locked until their scheduled date."
            isSigningIn={isSigningIn}
            error={authError}
            onSignIn={() => void handleSignIn()}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeView === 'capsules' && authReady && user && (
          <DashboardView
            capsules={capsules}
            nowMs={syncedNowMs}
            isLoading={isLoadingCapsules}
            error={loadError}
            userEmail={user.email}
            onRetry={() => void loadCapsules(false)}
            onSignOut={() => void handleSignOut()}
            onCreateCapsule={() => handleCreateCapsule()}
            onBackHome={() => handleNavigate('home')}
            onSelectCapsule={handleOpenCapsule}
            onRequestDelete={(capsule) => {
              setDeleteError(null);
              setCapsulePendingDelete(capsule);
            }}
          />
        )}

        {activeView === 'create' && authReady && user && (
          <CreateCapsuleView
            initialCategory={selectedCategory}
            isSaving={isSaving}
            submitError={saveError}
            serverFieldErrors={serverFieldErrors}
            onClearServerError={(field) => {
              setSaveError(null);
              if (field && serverFieldErrors?.[field]) {
                setServerFieldErrors((prev) => {
                  if (!prev) return undefined;
                  const next = { ...prev };
                  delete next[field];
                  return Object.keys(next).length > 0 ? next : undefined;
                });
              }
            }}
            onSelectCategory={setSelectedCategory}
            onSaveCapsule={handleSaveCapsule}
            onBackHome={() => handleNavigate('home')}
            onOpenVault={() => handleNavigate('capsules')}
          />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />

      <CapsuleDetailModal
        capsule={activeCapsule}
        nowMs={syncedNowMs}
        isLoadingDetail={isLoadingDetail}
        detailError={detailError}
        suppressEscape={Boolean(capsulePendingDelete)}
        onRetryDetail={activeCapsuleId ? () => void loadCapsuleDetail(activeCapsuleId) : undefined}
        onClose={handleCloseDetail}
        onRequestDelete={(capsule) => {
          setDeleteError(null);
          setCapsulePendingDelete(capsule);
        }}
      />

      <DeleteConfirmModal
        capsule={capsulePendingDelete}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteError(null);
            setCapsulePendingDelete(null);
          }
        }}
        onConfirm={(id) => void handleConfirmDelete(id)}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="capsule-reveal fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-[rgba(228,185,126,0.35)] bg-[#0f1429]/95 px-4 py-3 text-sm text-[var(--color-ink-primary)] shadow-lg backdrop-blur-md max-w-[calc(100vw-3rem)]"
        >
          <CheckCircle2
            className="w-4 h-4 text-[var(--color-accent-gold)] shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
