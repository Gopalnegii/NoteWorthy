'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import NoteCard from '@/components/NoteCard';
import NoteEditor from '@/components/NoteEditor';
import ConfirmModal from '@/components/ConfirmModal';
import ResetPasswordModal from '@/components/ResetPasswordModal';
import { authApi, notesApi } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [error, setError] = useState('');

  const verifyAndLoad = useCallback(async () => {
    try {
      const [{ user: currentUser }, { notes: fetchedNotes }] = await Promise.all([
        authApi.me(),
        notesApi.getAll(),
      ]);
      setUser(currentUser);
      setNotes(fetchedNotes || []);
      setError('');
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        setNotes([]);
        router.replace('/login');
        return;
      }
      setError(err.message || 'Failed to load dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    verifyAndLoad();

    // Re-verify session if browser restores page from bfcache (Back button)
    const handlePageShow = (event) => {
      if (event.persisted) {
        verifyAndLoad();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [verifyAndLoad]);

  const handleCreateNote = async (payload) => {
    const { note } = await notesApi.create(payload);
    setNotes((prev) => [note, ...prev]);
    setActiveNote(note);
    setIsCreating(false);
    return note;
  };

  const handleUpdateNote = async (id, payload) => {
    const { note } = await notesApi.update(id, payload);
    setNotes((prev) => prev.map((item) => (item._id === id ? note : item)));
    setActiveNote(note);
    return note;
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    setIsDeleting(true);
    try {
      await notesApi.remove(noteToDelete._id);
      setNotes((prev) => prev.filter((item) => item._id !== noteToDelete._id));
      setNoteToDelete(null);
    } catch (err) {
      setError(err.message || 'Failed to delete note.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setNotes([]);
      router.replace('/login');
    }
  };

  const handleBackToGrid = () => {
    setActiveNote(null);
    setIsCreating(false);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading your notes...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isEditingView = Boolean(activeNote) || isCreating;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/30 pb-24 transition-colors dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60">
      <Navbar
        user={user}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        onOpenResetPassword={() => setIsResetPasswordOpen(true)}
      />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        {isEditingView ? (
          <NoteEditor
            note={activeNote}
            onCreate={handleCreateNote}
            onUpdate={handleUpdateNote}
            onBack={handleBackToGrid}
          />
        ) : (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-600/80 dark:text-indigo-400">
                Your Notes ({notes.length})
              </h2>
            </div>

            {notes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200 bg-white/80 p-12 text-center backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  No notes yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Click the + button at the bottom right to create your first note.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {notes.map((note) => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    onOpen={(selected) => {
                      setIsCreating(false);
                      setActiveNote(selected);
                    }}
                    onRequestDelete={(selected) => setNoteToDelete(selected)}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {!isEditingView && (
        <button
          type="button"
          onClick={() => {
            setActiveNote(null);
            setIsCreating(true);
          }}
          aria-label="Create a new note"
          title="Create a new note"
          className="fixed bottom-6 right-6 flex h-14 items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-500 hover:to-violet-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:from-indigo-500 dark:to-violet-500 dark:shadow-indigo-950/60 dark:focus:ring-offset-slate-950"
        >
          <span className="text-xl leading-none">+</span>
          <span>New Note</span>
        </button>
      )}

      <ConfirmModal
        isOpen={Boolean(noteToDelete)}
        title="Delete Note"
        message={
          noteToDelete
            ? `Are you sure you want to delete "${noteToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setNoteToDelete(null)}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
      />
    </div>
  );
}
