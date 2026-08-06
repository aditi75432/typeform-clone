// frontend/src/app/builder/[id]/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormStore } from '@/store/formStore';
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
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';

// Custom Components
import { SortableSidebarItem } from '@/components/SortableSidebarItem';
import { QuestionEditor } from '@/components/QuestionEditor';
import { QuestionSettings } from '@/components/QuestionSettings';
import { QuestionType } from '@/types';

// Metadata used to render the "Add content" menu with proper labels + icons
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

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);

  // Zustand State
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
    saveForm
  } = useFormStore();

  // Local State: Tracks which question the user is currently editing in the center canvas
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  // Initialize sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), // Prevent accidental drags on simple clicks
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (formId) fetchForm(formId);
  }, [formId, fetchForm]);

  // Close the add-content menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Handler for when a user drops an item after dragging
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    // If dropped outside a valid zone or dropped in the same place, do nothing
    if (!over || active.id === over.id) return;

    // active.id and over.id are the array indices we passed as strings
    const oldIndex = parseInt(active.id as string, 10);
    const newIndex = parseInt(over.id as string, 10);

    reorderQuestions(oldIndex, newIndex);

    // Keep the currently active question selected even if it moved
    if (activeQuestionIndex === oldIndex) {
      setActiveQuestionIndex(newIndex);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await saveForm();
    setIsSaving(false);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    if (!form?.is_published) {
      togglePublish();
    }
    await saveForm();
    setIsPublishing(false);
  };

  const handleAddQuestion = (type: QuestionType) => {
    addQuestion(type as QuestionType);
    setActiveQuestionIndex(form ? form.questions.length : 0); // Select the newly created question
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

  // Ensure active index is valid (e.g., if we deleted the last question)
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
          <span className="px-4 py-1.5 text-sm font-medium text-gray-300 cursor-not-allowed" title="Coming soon">
            Connect
          </span>
          <span className="px-4 py-1.5 text-sm font-medium text-gray-300 cursor-not-allowed" title="Coming soon">
            Share
          </span>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <span
            className={`text-xs text-green-600 font-medium transition-opacity ${savedFlash ? 'opacity-100' : 'opacity-0'}`}
          >
            Saved
          </span>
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
            {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : form.is_published ? 'Update' : 'Publish'}
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left Sidebar: Questions List & Drag Engine */}
        <div className="w-72 border-r border-gray-200 bg-white flex flex-col overflow-hidden shrink-0">
          <div className="flex items-center justify-between px-4 h-12 border-b border-gray-100 shrink-0">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Content</h2>
            <span className="text-xs text-gray-400">{form.questions.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {/* DndContext tracks the drag state globally */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              {/* SortableContext requires an array of unique string IDs matching the items */}
              <SortableContext
                items={form.questions.map((_, i) => i.toString())}
                strategy={verticalListSortingStrategy}
              >
                <div>
                  {form.questions.map((q, index) => (
                    <SortableSidebarItem
                      key={index.toString()}
                      id={index.toString()} // We use the array index as the ID for sorting logic
                      index={index}
                      title={q.title}
                      type={q.type}
                      isActive={activeQuestionIndex === index}
                      onClick={() => setActiveQuestionIndex(index)}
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

          {/* Add content button + popover */}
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

        {/* Right Sidebar: Settings */}
        <div className="w-72 border-l border-gray-200 bg-white overflow-hidden shrink-0 hidden lg:flex flex-col">
          <div className="flex items-center px-5 h-12 border-b border-gray-100 shrink-0">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Question settings</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            {currentQuestion ? (
              <QuestionSettings
                question={currentQuestion}
                onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
              />
            ) : (
              <p className="text-sm text-gray-400">Select a question to edit its settings.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
