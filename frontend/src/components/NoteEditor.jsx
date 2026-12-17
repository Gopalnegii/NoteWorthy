'use client';

import { useEffect, useRef, useState } from 'react';

export default function NoteEditor({
  note = null,
  onCreate,
  onUpdate,
  onBack,
}) {
  const [noteId, setNoteId] = useState(note?._id || null);
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [saveStatus, setSaveStatus] = useState(note ? 'Saved' : 'New note');
  const [error, setError] = useState('');

  const lastSavedRef = useRef({
    title: note?.title || '',
    content: note?.content || '',
  });
  const timerRef = useRef(null);
  const isSavingRef = useRef(false);
  const currentIdRef = useRef(note?._id || null);

  useEffect(() => {
    const incomingId = note?._id || null;
    if (incomingId === currentIdRef.current) {
      return;
    }

    currentIdRef.current = incomingId;
    setNoteId(incomingId);
    setTitle(note?.title || '');
    setContent(note?.content || '');
    lastSavedRef.current = {
      title: note?.title || '',
      content: note?.content || '',
    };
    setSaveStatus(note ? 'Saved' : 'New note');
    setError('');
  }, [note]);

  const persistChanges = async (currentId, nextTitle, nextContent) => {
    const trimmedTitle = nextTitle.trim();
    const hasContent = nextContent.trim().length > 0;

    if (!trimmedTitle || !hasContent) {
      setSaveStatus('Title & content required to save');
      return;
    }

    if (
      currentId &&
      trimmedTitle === lastSavedRef.current.title &&
      nextContent === lastSavedRef.current.content
    ) {
      setSaveStatus('Saved');
      return;
    }

    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setSaveStatus('Saving...');
    setError('');

    try {
      if (!currentId) {
        const created = await onCreate({
          title: trimmedTitle,
          content: nextContent,
        });
        currentIdRef.current = created._id;
        setNoteId(created._id);
      } else {
        await onUpdate(currentId, {
          title: trimmedTitle,
          content: nextContent,
        });
      }

      lastSavedRef.current = {
        title: trimmedTitle,
        content: nextContent,
      };
      setSaveStatus('Saved');
    } catch (err) {
      setSaveStatus('Save failed');
      setError(err.message || 'Failed to save note.');
    } finally {
      isSavingRef.current = false;
    }
  };

  useEffect(() => {
    const trimmedTitle = title.trim();
    const hasContent = content.trim().length > 0;

    if (
      trimmedTitle === lastSavedRef.current.title &&
      content === lastSavedRef.current.content
    ) {
      return;
    }

    if (!trimmedTitle || !hasContent) {
      setSaveStatus('Title & content required to save');
      return;
    }

    setSaveStatus('Unsaved changes...');

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      persistChanges(noteId, title, content);
    }, 600);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [title, content, noteId]);

  const handleBack = async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (title.trim() && content.trim()) {
      await persistChanges(noteId, title, content);
    }

    onBack();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800"
        >
          <span aria-hidden="true">&larr;</span>
          Back
        </button>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            saveStatus === 'Save failed'
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
              : saveStatus === 'Saving...'
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
              : saveStatus === 'Saved'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {saveStatus}
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-md backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          maxLength={200}
          autoFocus={!note}
          className="mb-4 w-full border-b border-slate-200 bg-transparent pb-3 text-xl font-semibold text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400"
        />

        <textarea
          rows={14}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing your note..."
          className="w-full resize-y bg-transparent text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:outline-none dark:text-slate-200 dark:placeholder-slate-500"
        />
      </div>
    </div>
  );
}
