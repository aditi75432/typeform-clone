// frontend/src/store/formStore.ts
import { create } from 'zustand';
import { Form, FormTheme, Question, QuestionType, DEFAULT_THEME } from '@/types';
import { api } from '@/lib/api';

interface FormState {
  form: Form | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchForm: (id: number) => Promise<void>;
  updateFormTitle: (title: string) => void;
  togglePublish: () => void;
  updateTheme: (theme: Partial<FormTheme>) => void;

  // Question Actions
  addQuestion: (type: QuestionType) => void;
  updateQuestion: (index: number, updates: Partial<Question>) => void;
  deleteQuestion: (index: number) => void;
  reorderQuestions: (oldIndex: number, newIndex: number) => void;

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
      form.questions.sort((a: Question, b: Question) => a.order - b.order);
      // Parse theme from form properties if stored there
      if (!form.theme && form.properties?.theme) {
        form.theme = form.properties.theme;
      }
      if (!form.theme) form.theme = { ...DEFAULT_THEME };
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
      form: state.form
        ? { ...state.form, is_published: !state.form.is_published }
        : null,
    }));
  },

  updateTheme: (themeUpdates: Partial<FormTheme>) => {
    set((state) => {
      if (!state.form) return state;
      const currentTheme = state.form.theme ?? { ...DEFAULT_THEME };
      return {
        form: {
          ...state.form,
          theme: { ...currentTheme, ...themeUpdates },
        },
      };
    });
  },

  addQuestion: (type: QuestionType) => {
    set((state) => {
      if (!state.form) return state;

      const defaults: Partial<Question> = {};
      if (type === 'multiple_choice' || type === 'dropdown') {
        defaults.properties = { choices: ['Option 1', 'Option 2'] };
      } else if (type === 'rating') {
        defaults.properties = { scale: 5 };
      } else if (type === 'file_upload') {
        defaults.properties = { max_size_mb: 10, allowed_types: 'image/*,application/pdf' };
      } else {
        defaults.properties = {};
      }

      const newQuestion: Question = {
        type,
        title: '',
        description: null,
        is_required: false,
        order: state.form.questions.length,
        logic_jumps: [],
        ...defaults,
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
      return { form: { ...state.form, questions: newQuestions } };
    });
  },

  deleteQuestion: (index: number) => {
    set((state) => {
      if (!state.form) return state;
      const newQuestions = state.form.questions
        .filter((_, i) => i !== index)
        .map((q, i) => ({ ...q, order: i }));
      return { form: { ...state.form, questions: newQuestions } };
    });
  },

  reorderQuestions: (oldIndex: number, newIndex: number) => {
    set((state) => {
      if (!state.form) return state;
      const newQuestions = Array.from(state.form.questions);
      const [removed] = newQuestions.splice(oldIndex, 1);
      newQuestions.splice(newIndex, 0, removed);
      return {
        form: {
          ...state.form,
          questions: newQuestions.map((q, i) => ({ ...q, order: i })),
        },
      };
    });
  },

  saveForm: async () => {
    const { form } = get();
    if (!form) return;

    set({ isLoading: true, error: null });
    try {
      // Persist theme + logic_jumps inside properties so the backend doesn't need schema changes
      await api.updateForm(form.id, {
        title: form.title,
        is_published: form.is_published,
      });

      const questionsPayload = form.questions.map((q, i) => ({
        type: q.type,
        title: q.title,
        description: q.description,
        is_required: q.is_required,
        order: i,
        properties: {
          ...q.properties,
          // Embed logic_jumps inside properties JSON for backend storage
          _logic_jumps: q.logic_jumps ?? [],
        },
      }));

      await api.syncQuestions(form.id, questionsPayload);

      const updatedForm = await api.getForm(form.id);
      updatedForm.questions.sort((a: Question, b: Question) => a.order - b.order);
      // Re-hydrate logic_jumps from properties
      updatedForm.questions = updatedForm.questions.map((q: Question) => ({
        ...q,
        logic_jumps: q.properties._logic_jumps ?? [],
      }));
      if (!updatedForm.theme) updatedForm.theme = { ...DEFAULT_THEME };

      set({ form: updatedForm, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },
}));
