// frontend/src/app/builder/[id]/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormStore } from '@/store/formStore';
import { useToast } from '@/components/Toast';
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
  Lock,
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
];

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
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-7 h-7 animate-spin text-gray-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white">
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
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Navigation */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-30 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => router.push('/')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors shrink-0"
            aria-label="Back to workspace"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div className="w-7 h-7 rounded-md bg-[#262627] flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <input
            type="text"
            value={form.title}
            onChange={(e) => useFormStore.getState().updateFormTitle(e.target.value)}
            className="font-semibold text-sm text-[#262627] border-none focus:ring-0 p-1.5 hover:bg-gray-50 focus:bg-gray-50 rounded w-56 min-w-0"
          />
        </div>

        {/* Center tabs */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <span className="px-4 py-1.5 text-sm font-semibold text-[#262627] border-b-2 border-[#262627]">
            Create
          </span>
          <button
            onClick={() => router.push(`/results/${form.id}`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Results
          </button>
          <button
            onClick={() => router.push(`/builder/${form.id}/connect`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Connect
          </button>
          <button
            onClick={() => router.push(`/builder/${form.id}/share`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Share
          </button>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={() => window.open(`/to/${form.id}`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
          <button
            onClick={handlePublish}
            disabled={isPublishing}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold bg-[#262627] text-white rounded-md hover:bg-black transition-colors disabled:opacity-50"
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
        <div className="w-72 border-r border-gray-200 bg-white flex flex-col overflow-hidden shrink-0">
          <div className="flex items-center justify-between px-4 h-12 border-b border-gray-100 shrink-0">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Content</h2>
            <span className="text-xs text-gray-400">{form.questions.length}</span>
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
              <p className="text-xs text-gray-400 text-center py-8 px-4 leading-relaxed">
                No questions yet. Add your first one below.
              </p>
            )}
          </div>

          {/* Add content button */}
          <div className="p-3 border-t border-gray-100 shrink-0 relative" ref={addMenuRef}>
            <button
              onClick={() => setAddMenuOpen((o) => !o)}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-white bg-[#262627] rounded-lg hover:bg-black transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add content
            </button>

            {addMenuOpen && (
              <div className="absolute bottom-full left-3 right-3 mb-2 bg-white rounded-xl shadow-2xl border border-gray-200 p-1.5 z-40 max-h-[60vh] overflow-y-auto">
                <p className="px-2.5 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Question types
                </p>
                {QUESTION_TYPES.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    onClick={() => handleAddQuestion(type)}
                    className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                  >
                    <span className="flex items-center justify-center w-7 h-7 rounded-md bg-gray-100 text-gray-500">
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
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-gray-200 flex items-center justify-center mx-auto mb-4">
                <Plus className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-lg font-medium text-[#262627] mb-1">Start building your typeform</p>
              <p className="text-sm text-gray-500">
                Click <span className="font-semibold text-[#262627]">Add content</span> on the left to add your first question.
              </p>
            </div>
          )}
        </div>

        {/* Right Sidebar: tabbed settings */}
        <div className="w-72 border-l border-gray-200 bg-white overflow-hidden shrink-0 hidden lg:flex flex-col">
          {/* Tab bar */}
          <div className="flex items-center border-b border-gray-100 shrink-0">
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
                    onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
                  />
                ) : (
                  <p className="text-sm text-gray-400">Select a question to edit its settings.</p>
                )}
              </>
            )}

            {rightTab === 'theme' && <ThemePlaceholder />}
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
      className={`flex-1 flex flex-col items-center gap-0.5 px-2 py-2.5 text-[11px] font-semibold transition-colors border-b-2 ${
        active
          ? 'text-[#262627] border-[#262627]'
          : 'text-gray-400 border-transparent hover:text-gray-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ThemePlaceholder() {
  const COLORS = [
    { label: 'Midnight', bg: '#262627', text: '#fff' },
    { label: 'Ocean', bg: '#1e40af', text: '#fff' },
    { label: 'Forest', bg: '#065f46', text: '#fff' },
    { label: 'Rose', bg: '#9f1239', text: '#fff' },
    { label: 'Sand', bg: '#92400e', text: '#fff' },
    { label: 'Slate', bg: '#475569', text: '#fff' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        <span>Custom themes — coming soon</span>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Background color</p>
        <div className="grid grid-cols-3 gap-2">
          {COLORS.map((c) => (
            <button
              key={c.label}
              disabled
              title={c.label}
              className="h-10 rounded-lg border-2 border-transparent opacity-60 cursor-not-allowed transition-all"
              style={{ background: c.bg }}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Font</p>
        <div className="space-y-1.5">
          {['Inter', 'Playfair Display', 'Space Grotesk', 'Roboto Mono'].map((font) => (
            <button
              key={font}
              disabled
              className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-400 cursor-not-allowed opacity-60"
            >
              <span style={{ fontFamily: font }}>{font}</span>
              <Lock className="w-3 h-3" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function EndingPlaceholder() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        <span>Custom ending screen — coming soon</span>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Thank-you title</p>
        <input
          disabled
          placeholder="Thanks for completing this form"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed"
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subtitle</p>
        <textarea
          disabled
          placeholder="Now create your own — it&apos;s free, easy, and beautiful."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed resize-none"
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Button label</p>
        <input
          disabled
          placeholder="Create a typeform"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed"
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Show social share</p>
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg opacity-60">
          <span className="text-sm text-gray-400">Social sharing buttons</span>
          <div className="w-8 h-4 rounded-full bg-gray-300" />
        </div>
      </div>
    </div>
  );
}
