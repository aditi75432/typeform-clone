// frontend/src/app/builder/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormStore } from '@/store/formStore';
import { Loader2, ArrowLeft, Plus, Save, Play } from 'lucide-react';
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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';

// Custom Components
import { SortableSidebarItem } from '@/components/SortableSidebarItem';
import { QuestionEditor } from '@/components/QuestionEditor';
import { QuestionSettings } from '@/components/QuestionSettings';
import { QuestionType } from '@/types';

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);
  
  // Zustand State - Notice we now extract `updateQuestion`
  const { 
    form, 
    isLoading, 
    error, 
    fetchForm, 
    addQuestion, 
    updateQuestion, 
    deleteQuestion, 
    reorderQuestions, 
    saveForm 
  } = useFormStore();
  
  // Local State: Tracks which question the user is currently editing in the center canvas
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), // Prevent accidental drags on simple clicks
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (formId) fetchForm(formId);
  }, [formId, fetchForm]);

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
  };

  if (isLoading || !form) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Ensure active index is valid (e.g., if we deleted the last question)
  const currentQuestion = form.questions[activeQuestionIndex];

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Navigation */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-white z-10 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/')} className="p-2 hover:bg-gray-100 rounded-md transition-colors">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <input 
            type="text"
            value={form.title}
            onChange={(e) => useFormStore.getState().updateFormTitle(e.target.value)}
            className="font-medium text-sm border-none focus:ring-0 p-1 hover:bg-gray-50 rounded w-64"
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium bg-black text-white rounded-md hover:bg-gray-800 transition-colors">
            <Play className="w-4 h-4" />
            Publish
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Questions List & Drag Engine */}
        <div className="w-72 border-r bg-gray-50 p-4 flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Questions</h2>
          </div>

          {/* DndContext tracks the drag state globally */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            {/* SortableContext requires an array of unique string IDs matching the items */}
            <SortableContext 
              items={form.questions.map((_, i) => i.toString())} 
              strategy={verticalListSortingStrategy}
            >
              <div className="flex-1 overflow-y-auto min-h-[50vh]">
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

          {/* Add Question Menu */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Add New</h3>
            <div className="grid grid-cols-2 gap-2">
              {['short_text', 'multiple_choice', 'rating', 'yes_no'].map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    addQuestion(type as QuestionType);
                    setActiveQuestionIndex(form.questions.length); // Select the newly created question
                  }}
                  className="flex items-center justify-center gap-2 p-2 text-xs font-medium bg-white border border-gray-200 rounded hover:border-blue-500 hover:text-blue-600 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  {type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Canvas */}
        <div className="flex-1 bg-gray-100 flex items-center justify-center p-8 overflow-y-auto">
          {currentQuestion ? (
            <QuestionEditor 
              question={currentQuestion}
              onChange={(updates) => updateQuestion(activeQuestionIndex, updates)}
            />
          ) : (
            <div className="text-gray-400 text-center">
              <p>No questions yet.</p>
              <p className="text-sm">Click an option on the left to add one.</p>
            </div>
          )}
        </div>

        {/* Right Sidebar: Settings */}
        <div className="w-72 border-l bg-white p-6 overflow-y-auto">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-6">Settings</h2>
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
  );
}