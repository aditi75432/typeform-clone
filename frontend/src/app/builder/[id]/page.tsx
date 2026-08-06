// frontend/src/app/builder/[id]/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormStore } from '@/store/formStore';
import { useToast } from '@/components/Toast';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  Loader2,
  ChevronLeft,
  Plus,
  Eye,
  Type,
  AlignLeft,
  List,
  ChevronDown,
  Mail,
  Hash,
  ToggleLeft,
  Star,
  Settings2,
  Palette,
  MessageSquare,
  Upload,
  Calendar,
  Clock,
  GitBranch,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { SortableSidebarItem } from '@/components/SortableSidebarItem';
import { QuestionEditor } from '@/components/QuestionEditor';
import { QuestionSettings } from '@/components/QuestionSettings';
import { QuestionType, FormTheme, DEFAULT_THEME } from '@/types';

const QUESTION_TYPES: { type: QuestionType; label: string; icon: React.ReactNode }[] = [
  { type: 'short_text',     label: 'Short text',      icon: <Type className="w-4 h-4" /> },
  { type: 'long_text',      label: 'Long text',       icon: <AlignLeft className="w-4 h-4" /> },
  { type: 'multiple_choice',label: 'Multiple choice', icon: <List className="w-4 h-4" /> },
  { type: 'dropdown',       label: 'Dropdown',        icon: <ChevronDown className="w-4 h-4" /> },
  { type: 'email',          label: 'Email',           icon: <Mail className="w-4 h-4" /> },
  { type: 'number',         label: 'Number',          icon: <Hash className="w-4 h-4" /> },
  { type: 'yes_no',         label: 'Yes / No',        icon: <ToggleLeft className="w-4 h-4" /> },
  { type: 'rating',         label: 'Rating',          icon: <Star className="w-4 h-4" /> },
  { type: 'date',           label: 'Date',            icon: <Calendar className="w-4 h-4" /> },
  { type: 'time',           label: 'Time',            icon: <Clock className="w-4 h-4" /> },
  { type: 'file_upload',    label: 'File upload',     icon: <Upload className="w-4 h-4" /> },
];

const THEME_PRESETS: { label: string; theme: FormTheme }[] = [
  { label: 'Classic',   theme: { bg_color: '#ffffff', accent_color: '#2563eb', text_color: '#111827', font: 'Inter' } },
  { label: 'Midnight',  theme: { bg_color: '#0f0f18', accent_color: '#a78bfa', text_color: '#f1f5f9', font: 'Inter' } },
  { label: 'Forest',    theme: { bg_color: '#f0fdf4', accent_color: '#16a34a', text_color: '#14532d', font: 'Inter' } },
  { label: 'Rose',      theme: { bg_color: '#fff1f2', accent_color: '#e11d48', text_color: '#4c0519', font: 'Inter' } },
  { label: 'Slate',     theme: { bg_color: '#f8fafc', accent_color: '#475569', text_color: '#0f172a', font: 'Space Grotesk' } },
  { label: 'Aubergine', theme: { bg_color: '#2d0a31', accent_color: '#e879f9', text_color: '#fdf4ff', font: 'Playfair Display' } },
];

const FONTS = ['Inter', 'Playfair Display', 'Space Grotesk', 'Roboto Mono'];

type RightPanelTab = 'question' | 'theme' | 'ending';

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const formId = Number(params.id);

  const {
    form,
    isLoading,
    error,
    fetchForm,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    reorderQuestions,
    togglePublish,
    updateTheme,
    saveForm,
  } = useFormStore();

  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [rightTab, setRightTab] = useState<RightPanelTab>('question');
  const addMenuRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (formId) fetchForm(formId);
  }, [formId, fetchForm]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = parseInt(active.id as string, 10);
    const newIndex = parseInt(over.id as string, 10);
    reorderQuestions(oldIndex, newIndex);
    if (activeQuestionIndex === oldIndex) setActiveQuestionIndex(newIndex);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveForm();
      toast('Changes saved');
    } catch {
      toast('Failed to save', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    const wasPublished = form?.is_published ?? false;
    try {
      if (!wasPublished) togglePublish();
      await saveForm();
      toast(wasPublished ? 'Form updated' : 'Form published — share the link to start collecting responses.');
    } catch {
      toast('Failed to publish', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleAddQuestion = (type: QuestionType) => {
    addQuestion(type);
    setActiveQuestionIndex(form ? form.questions.length : 0);
    setAddMenuOpen(false);
  };

  if (isLoading && !form) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[var(--bg)]">
        <Loader2 className="w-7 h-7 animate-spin text-[var(--text-subtle)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg)]">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!form) return null;

  const currentQuestion = form.questions[activeQuestionIndex];
  const theme = form.theme ?? DEFAULT_THEME;

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)] overflow-hidden">
      {/* Top Navigation */}
      <header className="h-14 border-b border-[var(--border)] flex items-center justify-between px-4 bg-[var(--bg)] z-30 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => router.push('/')}
            className="p-2 hover:bg-[var(--bg-muted)] rounded-md transition-colors shrink-0"
            aria-label="Back to workspace"
          >
            <ChevronLeft className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
          <div className="w-7 h-7 rounded-md bg-[var(--text)] flex items-center justify-center shrink-0">
            <span className="text-[var(--bg)] font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <input
            type="text"
            value={form.title}
            onChange={(e) => useFormStore.getState().updateFormTitle(e.target.value)}
            className="font-semibold text-sm text-[var(--text)] border-none focus:ring-0 p-1.5 hover:bg-[var(--bg-muted)] focus:bg-[var(--bg-muted)] rounded w-56 min-w-0 bg-transparent"
          />
        </div>

        {/* Center tabs */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          {[
            { label: 'Create', active: true, onClick: undefined },
            { label: 'Results', active: false, onClick: () => router.push(`/results/${form.id}`) },
            { label: 'Connect', active: false, onClick: () => router.push(`/builder/${form.id}/connect`) },
            { label: 'Share',   active: false, onClick: () => router.push(`/builder/${form.id}/share`) },
          ].map(({ label, active, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className={`px-4 py-1.5 text-sm font-medium transition-colors border-b-2 ${
                active
                  ? 'font-semibold text-[var(--text)] border-[var(--text)]'
                  : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <ThemeToggle />
          <button
            onClick={() => window.open(`/to/${form.id}`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-muted)] rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-1.5 text-sm font-medium text-[var(--text-muted)] bg-[var(--bg)] border border-[var(--border)] rounded-md hover:bg-[var(--bg-muted)] transition-colors disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
          <button
            onClick={handlePublish}
            disabled={isPublishing}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold bg-[var(--text)] text-[var(--bg)] rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isPublishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : form.is_published ? (
              'Update'
            ) : (
              'Publish'
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-72 border-r border-[var(--border)] bg-[var(--bg)] flex flex-col overflow-hidden shrink-0">
          <div className="flex items-center justify-between px-4 h-12 border-b border-[var(--border-muted)] shrink-0">
            <h2 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider">
              Content
            </h2>
            <span className="text-xs text-[var(--text-subtle)]">{form.questions.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={form.questions.map((_, i) => i.toString())}
                strategy={verticalListSortingStrategy}
              >
                <div>
                  {form.questions.map((q, index) => (
                    <SortableSidebarItem
                      key={index.toString()}
                      id={index.toString()}
                      index={index}
                      title={q.title}
                      type={q.type}
                      isActive={activeQuestionIndex === index}
                      onClick={() => {
                        setActiveQuestionIndex(index);
                        setRightTab('question');
                      }}
                      onDelete={() => {
                        deleteQuestion(index);
                        if (activeQuestionIndex >= index && activeQuestionIndex > 0) {
                          setActiveQuestionIndex(activeQuestionIndex - 1);
                        }
                      }}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {form.questions.length === 0 && (
              <p className="text-xs text-[var(--text-subtle)] text-center py-8 px-4 leading-relaxed">
                No questions yet. Add your first one below.
              </p>
            )}
          </div>

          {/* Add content button */}
          <div className="p-3 border-t border-[var(--border-muted)] shrink-0 relative" ref={addMenuRef}>
            <button
              onClick={() => setAddMenuOpen((o) => !o)}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-[var(--bg)] bg-[var(--text)] rounded-lg hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Add content
            </button>

            {addMenuOpen && (
              <div className="absolute bottom-full left-3 right-3 mb-2 bg-[var(--card)] rounded-xl shadow-2xl border border-[var(--border)] p-1.5 z-40 max-h-[60vh] overflow-y-auto">
                <p className="px-2.5 py-1.5 text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider">
                  Question types
                </p>
                {QUESTION_TYPES.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    onClick={() => handleAddQuestion(type)}
                    className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-[var(--text-muted)] hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950 transition-colors"
                  >
                    <span className="flex items-center justify-center w-7 h-7 rounded-md bg-[var(--bg-muted)] text-[var(--text-muted)]">
                      {icon}
                    </span>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Canvas */}
        <div className="flex-1 tf-canvas flex items-center justify-center p-8 overflow-y-auto">
          {currentQuestion ? (
            <QuestionEditor
              question={currentQuestion}
              onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
            />
          ) : (
            <div className="text-center max-w-sm">
              <div className="w-14 h-14 rounded-2xl bg-[var(--card)] shadow-sm border border-[var(--border)] flex items-center justify-center mx-auto mb-4">
                <Plus className="w-6 h-6 text-[var(--text-subtle)]" />
              </div>
              <p className="text-lg font-medium text-[var(--text)] mb-1">
                Start building your typeform
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Click <span className="font-semibold text-[var(--text)]">Add content</span> on the
                left to add your first question.
              </p>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="w-72 border-l border-[var(--border)] bg-[var(--bg)] overflow-hidden shrink-0 hidden lg:flex flex-col">
          {/* Tab bar */}
          <div className="flex items-center border-b border-[var(--border-muted)] shrink-0">
            <TabButton
              icon={<Settings2 className="w-4 h-4" />}
              label="Question"
              active={rightTab === 'question'}
              onClick={() => setRightTab('question')}
            />
            <TabButton
              icon={<Palette className="w-4 h-4" />}
              label="Theme"
              active={rightTab === 'theme'}
              onClick={() => setRightTab('theme')}
            />
            <TabButton
              icon={<MessageSquare className="w-4 h-4" />}
              label="Ending"
              active={rightTab === 'ending'}
              onClick={() => setRightTab('ending')}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {rightTab === 'question' && (
              <>
                {currentQuestion ? (
                  <QuestionSettings
                    question={currentQuestion}
                    allQuestions={form.questions}
                    onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
                  />
                ) : (
                  <p className="text-sm text-[var(--text-subtle)]">
                    Select a question to edit its settings.
                  </p>
                )}
              </>
            )}

            {rightTab === 'theme' && (
              <ThemePanel theme={theme} onUpdate={updateTheme} />
            )}

            {rightTab === 'ending' && (
              <EndingPlaceholder />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function TabButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-0.5 px-2 py-2.5 text-[11px] font-semibold transition-colors border-b-2 ${
        active
          ? 'text-[var(--text)] border-[var(--text)]'
          : 'text-[var(--text-subtle)] border-transparent hover:text-[var(--text-muted)]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ThemePanel({
  theme,
  onUpdate,
}: {
  theme: FormTheme;
  onUpdate: (t: Partial<FormTheme>) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Presets */}
      <div>
        <p className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-3">
          Presets
        </p>
        <div className="grid grid-cols-3 gap-2">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.label}
              title={preset.label}
              onClick={() => onUpdate(preset.theme)}
              style={{ background: preset.theme.bg_color, borderColor: preset.theme.accent_color }}
              className="h-10 rounded-lg border-2 text-[10px] font-bold transition-all hover:scale-105 overflow-hidden"
            >
              <span style={{ color: preset.theme.text_color }} className="block truncate px-1">
                {preset.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <p className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-3">
          Colors
        </p>
        <div className="space-y-3">
          {(
            [
              { key: 'bg_color', label: 'Background' },
              { key: 'accent_color', label: 'Accent' },
              { key: 'text_color', label: 'Text' },
            ] as { key: keyof FormTheme; label: string }[]
          ).map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-muted)]">{label}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-subtle)] font-mono">
                  {theme[key] as string}
                </span>
                <label className="cursor-pointer">
                  <div
                    style={{ background: theme[key] as string }}
                    className="w-7 h-7 rounded-md border-2 border-[var(--border)] shadow-sm"
                  />
                  <input
                    type="color"
                    value={theme[key] as string}
                    onChange={(e) => onUpdate({ [key]: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Font */}
      <div>
        <p className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-3">
          Font
        </p>
        <div className="space-y-1.5">
          {FONTS.map((font) => (
            <button
              key={font}
              onClick={() => onUpdate({ font })}
              style={{ fontFamily: font }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm border transition-colors ${
                theme.font === font
                  ? 'bg-blue-600/10 border-blue-600 text-blue-700'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:border-blue-400'
              }`}
            >
              <span>{font}</span>
              {theme.font === font && (
                <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12">
                    <path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </svg>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Preview swatch */}
      <div>
        <p className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-3">
          Preview
        </p>
        <div
          style={{
            background: theme.bg_color,
            fontFamily: theme.font,
          }}
          className="rounded-xl border border-[var(--border)] px-5 py-4 space-y-2"
        >
          <p style={{ color: theme.text_color }} className="text-xs font-semibold">
            1 →
          </p>
          <p style={{ color: theme.text_color }} className="text-sm font-light leading-snug">
            How did you hear about us?
          </p>
          <div
            style={{ borderColor: `${theme.accent_color}55`, background: `${theme.accent_color}15` }}
            className="flex items-center gap-2 px-3 py-2 rounded-md border text-xs mt-2"
          >
            <span
              style={{ background: theme.accent_color, color: '#fff' }}
              className="w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center"
            >
              A
            </span>
            <span style={{ color: theme.text_color }}>Social media</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function EndingPlaceholder() {
  return (
    <div className="space-y-5">
      <p className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider">
        Thank-you screen
      </p>

      <div>
        <label className="text-xs text-[var(--text-muted)] mb-1.5 block">Title</label>
        <input
          disabled
          placeholder="Thanks for completing this form"
          className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--bg-muted)] text-[var(--text-subtle)] cursor-not-allowed"
        />
      </div>

      <div>
        <label className="text-xs text-[var(--text-muted)] mb-1.5 block">Subtitle</label>
        <textarea
          disabled
          placeholder="Now create your own — it's free, easy, and beautiful."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--bg-muted)] text-[var(--text-subtle)] cursor-not-allowed resize-none"
        />
      </div>

      <div>
        <label className="text-xs text-[var(--text-muted)] mb-1.5 block">Button label</label>
        <input
          disabled
          placeholder="Create a typeform"
          className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--bg-muted)] text-[var(--text-subtle)] cursor-not-allowed"
        />
      </div>

      <p className="text-xs text-[var(--text-subtle)] italic">
        Custom ending screens — coming in a future update.
      </p>
    </div>
  );
}
