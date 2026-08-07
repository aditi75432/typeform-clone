'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormStore } from '@/store/formStore';
import { useToast } from '@/components/Toast';
import { useAppTheme } from '@/components/ThemeProvider';
import { ThemePanel } from '@/components/ThemePanel';
import { LogicJumpsPanel } from '@/components/LogicJumpsPanel';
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
  Moon,
  Sun,
  GitBranch,
  Paperclip,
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
import { QuestionType } from '@/types';

const QUESTION_TYPES: { type: QuestionType; label: string; icon: React.ReactNode }[] = [
  { type: 'short_text', label: 'Short text', icon: <Type className="w-4 h-4" /> },
  { type: 'long_text', label: 'Long text', icon: <AlignLeft className="w-4 h-4" /> },
  { type: 'multiple_choice', label: 'Multiple choice', icon: <List className="w-4 h-4" /> },
  { type: 'dropdown', label: 'Dropdown', icon: <ChevronDown className="w-4 h-4" /> },
  { type: 'email', label: 'Email', icon: <Mail className="w-4 h-4" /> },
  { type: 'number', label: 'Number', icon: <Hash className="w-4 h-4" /> },
  { type: 'yes_no', label: 'Yes / No', icon: <ToggleLeft className="w-4 h-4" /> },
  { type: 'rating', label: 'Rating', icon: <Star className="w-4 h-4" /> },
  { type: 'file_upload', label: 'File upload', icon: <Paperclip className="w-4 h-4" /> },
];

type RightPanelTab = 'question' | 'logic' | 'theme' | 'ending';

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { isDark, toggle: toggleDark } = useAppTheme();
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
    saveForm,
    updateTheme,
    updateLogicJumps,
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
    if (activeQuestionIndex === oldIndex) {
      setActiveQuestionIndex(newIndex);
    }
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
      <div className="h-screen w-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
        <Loader2 className="w-7 h-7 animate-spin text-gray-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!form) return null;

  const currentQuestion = form.questions[activeQuestionIndex];

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ backgroundColor: 'var(--bg)', color: 'var(--fg)' }}>
      {/* Top Navigation */}
      <header
        className="h-14 border-b flex items-center justify-between px-4 z-30 shrink-0"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-md transition-colors shrink-0 hover:opacity-70"
            aria-label="Back to workspace"
          >
            <ChevronLeft className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </button>
          <div className="w-7 h-7 rounded-md bg-[#262627] dark:bg-white flex items-center justify-center shrink-0">
            <span className="text-white dark:text-[#262627] font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <input
            type="text"
            value={form.title}
            onChange={(e) => useFormStore.getState().updateFormTitle(e.target.value)}
            className="font-semibold text-sm border-none focus:ring-0 p-1.5 rounded w-56 min-w-0"
            style={{ backgroundColor: 'transparent', color: 'var(--fg)' }}
          />
        </div>

        {/* Center tabs */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <span
            className="px-4 py-1.5 text-sm font-semibold border-b-2"
            style={{ color: 'var(--fg)', borderColor: 'var(--fg)' }}
          >
            Create
          </span>
          <button
            onClick={() => router.push(`/results/${form.id}`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Results
          </button>
          <button
            onClick={() => router.push(`/builder/${form.id}/connect`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Connect
          </button>
          <button
            onClick={() => router.push(`/builder/${form.id}/share`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Share
          </button>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            className="p-2 rounded-md transition-colors hover:opacity-70"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4" style={{ color: 'var(--muted)' }} /> : <Moon className="w-4 h-4" style={{ color: 'var(--muted)' }} />}
          </button>
          <button
            onClick={() => window.open(`/to/${form.id}?preview=1`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-1.5 text-sm font-medium border rounded-md transition-colors disabled:opacity-50 hover:opacity-80"
            style={{ borderColor: 'var(--border)', color: 'var(--fg)', backgroundColor: 'var(--surface)' }}
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
          <button
            onClick={handlePublish}
            disabled={isPublishing}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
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
        <div
          className="w-72 border-r flex flex-col overflow-hidden shrink-0"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
        >
          <div
            className="flex items-center justify-between px-4 h-12 border-b shrink-0"
            style={{ borderColor: 'var(--border)' }}
          >
            <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Content</h2>
            <span className="text-xs" style={{ color: 'var(--muted)' }}>{form.questions.length}</span>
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
              <p className="text-xs text-center py-8 px-4 leading-relaxed" style={{ color: 'var(--muted)' }}>
                No questions yet. Add your first one below.
              </p>
            )}
          </div>

          {/* Add content button */}
          <div className="p-3 border-t shrink-0 relative" style={{ borderColor: 'var(--border)' }} ref={addMenuRef}>
            <button
              onClick={() => setAddMenuOpen((o) => !o)}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
            >
              <Plus className="w-4 h-4" />
              Add content
            </button>

            {addMenuOpen && (
              <div
                className="absolute bottom-full left-3 right-3 mb-2 rounded-xl shadow-2xl border p-1.5 z-40 max-h-[60vh] overflow-y-auto"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                  Question types
                </p>
                {QUESTION_TYPES.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    onClick={() => handleAddQuestion(type)}
                    className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-colors hover:bg-blue-50 hover:text-blue-700"
                    style={{ color: 'var(--fg)' }}
                  >
                    <span
                      className="flex items-center justify-center w-7 h-7 rounded-md text-gray-500"
                      style={{ backgroundColor: 'var(--surface)' }}
                    >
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
              <div
                className="w-14 h-14 rounded-2xl shadow-sm border flex items-center justify-center mx-auto mb-4"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
              >
                <Plus className="w-6 h-6" style={{ color: 'var(--muted)' }} />
              </div>
              <p className="text-lg font-medium mb-1" style={{ color: 'var(--fg)' }}>Start building your typeform</p>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Click <span className="font-semibold" style={{ color: 'var(--fg)' }}>Add content</span> on the left to add your first question.
              </p>
            </div>
          )}
        </div>

        {/* Right Sidebar: tabbed settings */}
        <div
          className="w-72 border-l overflow-hidden shrink-0 hidden lg:flex flex-col"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
        >
          {/* Tab bar */}
          <div className="flex items-center border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
            <TabButton
              icon={<Settings2 className="w-4 h-4" />}
              label="Question"
              active={rightTab === 'question'}
              onClick={() => setRightTab('question')}
            />
            <TabButton
              icon={<GitBranch className="w-4 h-4" />}
              label="Logic"
              active={rightTab === 'logic'}
              onClick={() => setRightTab('logic')}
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
                    onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
                  />
                ) : (
                  <p className="text-sm" style={{ color: 'var(--muted)' }}>Select a question to edit its settings.</p>
                )}
              </>
            )}

            {rightTab === 'logic' && (
              <>
                {currentQuestion ? (
                  <LogicJumpsPanel
                    question={currentQuestion}
                    allQuestions={form.questions}
                    onChange={(jumps) => updateLogicJumps(activeQuestionIndex, jumps)}
                  />
                ) : (
                  <p className="text-sm" style={{ color: 'var(--muted)' }}>Select a question to add logic rules.</p>
                )}
              </>
            )}

            {rightTab === 'theme' && (
              <ThemePanel
                theme={form.theme || {}}
                onChange={(updates) => updateTheme(updates)}
              />
            )}

            {rightTab === 'ending' && <EndingPlaceholder />}
          </div>
        </div>
      </div>
    </div>
  );
}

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
      className={`flex-1 flex flex-col items-center gap-0.5 px-1 py-2.5 text-[10px] font-semibold transition-colors border-b-2 ${
        active
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent hover:opacity-70'
      }`}
      style={active ? {} : { color: 'var(--muted)' }}
    >
      {icon}
      {label}
    </button>
  );
}

function EndingPlaceholder() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
          Thank-you title
        </p>
        <input
          disabled
          placeholder="Thanks for completing this form"
          className="w-full px-3 py-2 text-sm border rounded-lg cursor-not-allowed opacity-50"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--muted)' }}
        />
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
          Subtitle
        </p>
        <textarea
          disabled
          placeholder="Now create your own — it's free, easy, and beautiful."
          rows={3}
          className="w-full px-3 py-2 text-sm border rounded-lg cursor-not-allowed resize-none opacity-50"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--muted)' }}
        />
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted)' }}>
          Button label
        </p>
        <input
          disabled
          placeholder="Create a typeform"
          className="w-full px-3 py-2 text-sm border rounded-lg cursor-not-allowed opacity-50"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--muted)' }}
        />
      </div>
    </div>
  );
}
