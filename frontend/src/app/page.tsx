// frontend/src/app/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { FormListItem } from '@/types';
import { useToast, useConfirm } from '@/components/Toast';
import { useAppTheme } from '@/components/ThemeProvider';
import {
  Plus,
  Loader2,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  BarChart3,
  Share2,
  Search,
  FolderClosed,
  LayoutGrid,
  Globe,
  Lock,
  Link2,
  X,
  Check,
  ExternalLink,
  Moon,
  Sun,
} from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const { confirm } = useConfirm();
  const { isDark, toggle: toggleDark } = useAppTheme();
  const [forms, setForms] = useState<FormListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [renamingId, setRenamingId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [shareModalId, setShareModalId] = useState<number | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchForms();
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const fetchForms = async () => {
    try {
      const data = await api.getForms();
      setForms(data);
    } catch {
      toast('Failed to load forms', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateForm = async () => {
    setIsCreating(true);
    try {
      const newForm = await api.createForm({ title: 'My New Form' });
      router.push(`/builder/${newForm.id}`);
    } catch {
      toast('Could not create a new form', 'error');
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    setMenuOpenId(null);
    const ok = await confirm({
      title: 'Delete this typeform?',
      description: 'All responses will be permanently removed. This cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.deleteForm(id);
      setForms((prev) => prev.filter((f) => f.id !== id));
      toast('Form deleted');
    } catch {
      toast('Could not delete this form', 'error');
    }
  };

  const handleDuplicate = async (form: FormListItem) => {
    setMenuOpenId(null);
    try {
      const source = await api.getForm(form.id);
      const copy = await api.createForm({ title: `${form.title} (copy)` });
      if (source.questions?.length) {
        const payload = source.questions.map((q: any, i: number) => ({
          type: q.type,
          title: q.title,
          description: q.description,
          is_required: q.is_required,
          order: i,
          properties: q.properties,
        }));
        await api.syncQuestions(copy.id, payload);
      }
      await fetchForms();
      toast(`"${form.title}" duplicated`);
    } catch {
      toast('Could not duplicate this form', 'error');
    }
  };

  const startRename = (form: FormListItem) => {
    setMenuOpenId(null);
    setRenamingId(form.id);
    setRenameValue(form.title);
  };

  const commitRename = async (id: number) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (!title) return;
    setForms((prev) => prev.map((f) => (f.id === id ? { ...f, title } : f)));
    try {
      await api.updateForm(id, { title });
      toast('Form renamed');
    } catch {
      toast('Could not rename form', 'error');
      fetchForms();
    }
  };

  const handleTogglePublish = async (form: FormListItem) => {
    setMenuOpenId(null);
    setTogglingId(form.id);
    const newPublished = !form.is_published;
    setForms((prev) => prev.map((f) => (f.id === form.id ? { ...f, is_published: newPublished } : f)));
    try {
      await api.updateForm(form.id, { is_published: newPublished });
      toast(newPublished ? 'Form published — share the link to collect responses.' : 'Form unpublished.', newPublished ? 'success' : 'info');
    } catch {
      toast('Could not update publish status', 'error');
      setForms((prev) => prev.map((f) => (f.id === form.id ? { ...f, is_published: form.is_published } : f)));
    } finally {
      setTogglingId(null);
    }
  };

  const openShareModal = (id: number) => {
    setMenuOpenId(null);
    setShareCopied(false);
    setShareModalId(id);
  };

  const copyShareLink = async (id: number) => {
    const url = `${window.location.origin}/to/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      toast('Link copied to clipboard');
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      toast('Could not copy link', 'error');
    }
  };

  const visibleForms = forms.filter((f) =>
    f.title.toLowerCase().includes(query.toLowerCase())
  );

  const shareForm = shareModalId ? forms.find((f) => f.id === shareModalId) : null;
  const shareUrl =
    typeof window !== 'undefined' && shareModalId ? `${window.location.origin}/to/${shareModalId}` : '';

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg)', color: 'var(--fg)' }}>
      {/* Top navigation bar */}
      <header
        className="h-16 border-b flex items-center justify-between px-6 shrink-0 sticky top-0 z-30"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-[#262627] flex items-center justify-center">
            <span className="text-white font-black text-lg leading-none tracking-tighter">T</span>
          </div>
          <span className="font-bold text-[15px] tracking-tight" style={{ color: 'var(--fg)' }}>Typeform</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm" style={{ color: 'var(--muted)' }}>
            <span className="hidden md:inline">Free plan</span>
          </div>
          <button
            onClick={toggleDark}
            className="p-2 rounded-md transition-colors hover:opacity-70"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4" style={{ color: 'var(--muted)' }} /> : <Moon className="w-4 h-4" style={{ color: 'var(--muted)' }} />}
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
            DC
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left rail */}
        <aside className="hidden lg:flex flex-col w-64 border-r p-4 shrink-0" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}>
          <button
            onClick={handleCreateForm}
            disabled={isCreating}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 mb-6"
            style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create a new typeform
          </button>

          <nav className="space-y-1">
            <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium" style={{ backgroundColor: 'var(--surface)', color: 'var(--fg)' }}>
              <LayoutGrid className="w-4 h-4" />
              My workspace
            </div>
            <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-default hover:opacity-80" style={{ color: 'var(--muted)' }}>
              <FolderClosed className="w-4 h-4" />
              Shared with me
              <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full" style={{ color: 'var(--muted)', backgroundColor: 'var(--surface)' }}>Soon</span>
            </div>
          </nav>

          <div className="mt-auto pt-4 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
            <p className="font-medium mb-1">Responses collected</p>
            <p>{forms.reduce((a, f) => a + f.response_count, 0)} total this month</p>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 px-6 lg:px-10 py-8 max-w-[1400px] mx-auto w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--fg)' }}>My workspace</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                {forms.length} {forms.length === 1 ? 'typeform' : 'typeforms'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm border rounded-lg transition-colors"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--fg)' }}
                />
              </div>
              <button
                onClick={handleCreateForm}
                disabled={isCreating}
                className="flex lg:hidden items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
              >
                {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-32">
              <Loader2 className="w-7 h-7 animate-spin text-gray-300" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Create card always first */}
              <button
                onClick={handleCreateForm}
                className="group flex flex-col items-center justify-center h-52 rounded-xl border-2 border-dashed transition-colors hover:opacity-80"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors" style={{ backgroundColor: 'var(--surface)' }}>
                  <Plus className="w-6 h-6" style={{ color: 'var(--muted)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Create a new typeform</span>
                <span className="text-xs mt-1" style={{ color: 'var(--muted)' }}>Start from scratch</span>
              </button>

              {visibleForms.map((form) => (
                <div
                  key={form.id}
                  className="group relative h-52 rounded-xl border hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col overflow-hidden"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                >
                  {/* Thumbnail preview */}
                  <button
                    onClick={() => router.push(`/builder/${form.id}`)}
                    className="relative flex-1 w-full flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: 'var(--surface)' }}
                  >
                    <div className="text-left px-5 w-full">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 mb-1.5">
                        <span>1</span>
                        <span>&rarr;</span>
                      </div>
                      <p className="text-sm font-medium line-clamp-2 leading-snug" style={{ color: 'var(--fg)' }}>
                        {form.title}
                      </p>
                      <div className="mt-3 h-0.5 w-24 rounded-full" style={{ backgroundColor: 'var(--border)' }} />
                    </div>
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        form.is_published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          form.is_published ? 'bg-green-500' : 'bg-gray-400'
                        }`}
                      />
                      {form.is_published ? 'Published' : 'Draft'}
                    </span>
                  </button>

                  {/* Card footer */}
                  <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                    {renamingId === form.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => commitRename(form.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(form.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        className="flex-1 text-sm font-medium border-b border-blue-500 bg-transparent pb-0.5 mr-2"
                        style={{ color: 'var(--fg)' }}
                      />
                    ) : (
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-sm truncate" style={{ color: 'var(--fg)' }}>{form.title}</h3>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          {form.response_count} {form.response_count === 1 ? 'response' : 'responses'}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => router.push(`/results/${form.id}`)}
                        title="View results"
                        className="p-1.5 rounded-md text-gray-400 hover:text-[#262627] hover:bg-gray-100 transition-colors"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </button>
                      <div className="relative">
                        <button
                          onClick={() => setMenuOpenId(menuOpenId === form.id ? null : form.id)}
                          title="More"
                          className="p-1.5 rounded-md text-gray-400 hover:text-[#262627] hover:bg-gray-100 transition-colors"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {menuOpenId === form.id && (
                          <div
                            ref={menuRef}
                            className="absolute right-0 bottom-full mb-2 w-52 rounded-xl shadow-2xl border py-1.5 z-40"
                            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                          >
                            <MenuItem icon={<Pencil className="w-4 h-4" />} label="Rename" onClick={() => startRename(form)} />
                            <MenuItem icon={<Copy className="w-4 h-4" />} label="Duplicate" onClick={() => handleDuplicate(form)} />
                            <MenuItem
                              icon={<Share2 className="w-4 h-4" />}
                              label="Share link"
                              onClick={() => openShareModal(form.id)}
                            />
                            <MenuItem
                              icon={
                                togglingId === form.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : form.is_published ? (
                                  <Lock className="w-4 h-4" />
                                ) : (
                                  <Globe className="w-4 h-4" />
                                )
                              }
                              label={form.is_published ? 'Unpublish' : 'Publish'}
                              onClick={() => handleTogglePublish(form)}
                            />
                            <div className="my-1 border-t border-gray-100" />
                            <MenuItem
                              icon={<ExternalLink className="w-4 h-4" />}
                              label="Open live form"
                              onClick={() => {
                                setMenuOpenId(null);
                                window.open(`/to/${form.id}`, '_blank');
                              }}
                              disabled={!form.is_published}
                            />
                            <div className="my-1 border-t border-gray-100" />
                            <MenuItem
                              icon={<Trash2 className="w-4 h-4" />}
                              label="Delete"
                              danger
                              onClick={() => handleDelete(form.id)}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {visibleForms.length === 0 && !isLoading && query && (
                <div className="col-span-full py-16 text-center">
                  <p className="text-gray-400 text-sm">No forms match &ldquo;{query}&rdquo;</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Share Modal */}
      {shareModalId && shareForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShareModalId(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#262627] flex items-center justify-center">
                  <Share2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#262627]">Share typeform</h2>
                  <p className="text-xs text-gray-400 truncate max-w-[200px]">{shareForm.title}</p>
                </div>
              </div>
              <button
                onClick={() => setShareModalId(null)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!shareForm.is_published && (
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-4">
                <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Form is not published</p>
                  <p className="text-xs text-amber-600 mt-0.5">Respondents won&apos;t be able to fill this form until you publish it.</p>
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Public link
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg min-w-0">
                  <Link2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="text-sm text-gray-600 truncate font-mono text-xs">{shareUrl}</span>
                </div>
                <button
                  onClick={() => copyShareLink(shareModalId)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                    shareCopied ? 'bg-green-600 text-white' : 'bg-[#262627] text-white hover:bg-black'
                  }`}
                >
                  {shareCopied ? <Check className="w-4 h-4" strokeWidth={3} /> : <Copy className="w-4 h-4" />}
                  {shareCopied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              {!shareForm.is_published ? (
                <button
                  onClick={async () => {
                    await handleTogglePublish(shareForm);
                    setShareModalId(null);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-[#262627] text-white text-sm font-semibold rounded-lg hover:bg-black transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  Publish &amp; share
                </button>
              ) : (
                <button
                  onClick={() => window.open(`/to/${shareModalId}`, '_blank')}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open form
                </button>
              )}
              <button
                onClick={() => setShareModalId(null)}
                className="px-4 py-2 text-sm text-gray-500 hover:text-[#262627] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
        disabled
          ? 'cursor-not-allowed opacity-30'
          : danger
          ? 'text-red-600 hover:bg-red-50'
          : 'hover:opacity-80'
      }`}
      style={danger || disabled ? {} : { color: 'var(--fg)' }}
    >
      {icon}
      {label}
    </button>
  );
}
