// frontend/src/store/formStore.ts
import { create } from 'zustand';
import { Form, Question, QuestionType, FormThemeSettings, LogicJump } from '@/types';
import { api } from '@/lib/api';

interface FormState {
  form: Form | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchForm: (id: number) => Promise<void>;
  updateFormTitle: (title: string) => void;
  togglePublish: () => void;
  updateTheme: (theme: Partial<FormThemeSettings>) => void;
  
  // Question Actions
  addQuestion: (type: QuestionType) => void;
  updateQuestion: (index: number, updates: Partial<Question>) => void;
  deleteQuestion: (index: number) => void;
  reorderQuestions: (oldIndex: number, newIndex: number) => void;
  updateLogicJumps: (index: number, jumps: LogicJump[]) => void;
  
  // Save everything to backend
  saveForm: () => Promise<void>;
}

export const useFormStore = create<FormState>((set, get) => ({
  form: null,
  isLoading: false,
  error: null,

  fetchForm: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const form = await api.getForm(id);
      // Ensure questions are sorted by their order property
      form.questions.sort((a: Question, b: Question) => a.order - b.order);
      set({ form, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  updateFormTitle: (title: string) => {
    set((state) => ({
      form: state.form ? { ...state.form, title } : null,
    }));
  },

  togglePublish: () => {
    set((state) => ({
      form: state.form ? { ...state.form, is_published: !state.form.is_published } : null,
    }));
  },

  updateTheme: (themeUpdates) => {
    set((state) => ({
      form: state.form
        ? { ...state.form, theme: { ...(state.form.theme || {}), ...themeUpdates } as FormThemeSettings }
        : null,
    }));
  },

  addQuestion: (type: QuestionType) => {
    set((state) => {
      if (!state.form) return state;
      
      const newQuestion: Question = {
        type,
        title: '',
        description: null,
        is_required: false,
        order: state.form.questions.length, // Put it at the end
        properties: type === 'multiple_choice' || type === 'dropdown' 
          ? { choices: ['Option 1'] } 
          : {},
      };

      return {
        form: {
          ...state.form,
          questions: [...state.form.questions, newQuestion],
        },
      };
    });
  },

  updateQuestion: (index: number, updates: Partial<Question>) => {
    set((state) => {
      if (!state.form) return state;
      
      const newQuestions = [...state.form.questions];
      newQuestions[index] = { ...newQuestions[index], ...updates };
      
      return {
        form: { ...state.form, questions: newQuestions },
      };
    });
  },

  deleteQuestion: (index: number) => {
    set((state) => {
      if (!state.form) return state;
      
      const newQuestions = state.form.questions.filter((_, i) => i !== index);
      
      // Recalculate the order property for all remaining questions
      const reorderedQuestions = newQuestions.map((q, i) => ({ ...q, order: i }));
      
      return {
        form: { ...state.form, questions: reorderedQuestions },
      };
    });
  },

  updateLogicJumps: (index: number, jumps: LogicJump[]) => {
    set((state) => {
      if (!state.form) return state;
      const newQuestions = [...state.form.questions];
      newQuestions[index] = { ...newQuestions[index], logic_jumps: jumps };
      return { form: { ...state.form, questions: newQuestions } };
    });
  },

  reorderQuestions: (oldIndex: number, newIndex: number) => {
    set((state) => {
      if (!state.form) return state;
      
      const newQuestions = Array.from(state.form.questions);
      const [removed] = newQuestions.splice(oldIndex, 1);
      newQuestions.splice(newIndex, 0, removed);
      
      // Recalculate order property
      const reorderedQuestions = newQuestions.map((q, i) => ({ ...q, order: i }));
      
      return {
        form: { ...state.form, questions: reorderedQuestions },
      };
    });
  },

  saveForm: async () => {
    const { form } = get();
    if (!form) return;
    
    set({ isLoading: true, error: null });
    try {
      // 1. Update form metadata
      await api.updateForm(form.id, { 
        title: form.title, 
        is_published: form.is_published,
        theme: form.theme || null,
      });
      
      // 2. Sync all questions
      // We map over questions to remove any temporary properties or database IDs 
      // if they are newly added, letting the backend assign new IDs securely.
      const questionsPayload = form.questions.map((q, i) => ({
        type: q.type,
        title: q.title,
        description: q.description,
        is_required: q.is_required,
        order: i, // Force sequential order
        properties: q.properties,
        logic_jumps: q.logic_jumps || [],
      }));
      
      await api.syncQuestions(form.id, questionsPayload);
      
      // 3. Refetch to get the updated IDs from the database
      const updatedForm = await api.getForm(form.id);
      updatedForm.questions.sort((a: Question, b: Question) => a.order - b.order);
      
      set({ form: updatedForm, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },
}));
