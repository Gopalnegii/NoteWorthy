'use client';

export default function NoteCard({ note, onOpen, onRequestDelete }) {
  const formattedDate = new Date(note.updatedAt || note.createdAt).toLocaleString(
    undefined,
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  );

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onRequestDelete(note);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(note)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(note);
        }
      }}
      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-left shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-indigo-500/50 dark:hover:shadow-indigo-950/50"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-75 transition-opacity group-hover:opacity-100" />

      <div className="pt-1">
        <h3 className="mb-2 border-b border-slate-100 pb-2 text-base font-semibold text-slate-900 break-words dark:border-slate-800 dark:text-slate-100">
          {note.title}
        </h3>
        <p className="line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 break-words dark:text-slate-300">
          {note.content}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <time
          className="text-xs text-slate-400 dark:text-slate-500"
          dateTime={note.createdAt}
        >
          {formattedDate}
        </time>

        <button
          type="button"
          onClick={handleDeleteClick}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/60"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
