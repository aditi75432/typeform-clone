// frontend/src/types/index.ts

// Define the allowed question types to ensure type safety across the app
export type QuestionType = 'short_text' | 'long_text' | 'multiple_choice' | 'dropdown' | 'email' | 'number' | 'yes_no' | 'rating';

export interface Question {
  id?: number; // Optional because a newly added question won't have a DB ID yet
  form_id?: number;
  type: QuestionType;
  title: string;
  description: string | null;
  is_required: boolean;
  order: number;
  // properties handles type-specific config, like choices for a dropdown
  properties: Record<string, any>; 
}

export interface Form {
  id: number;
  title: string;
  is_published: boolean;
  created_at: string;
  questions: Question[];
}

export interface FormListItem {
  id: number;
  title: string;
  is_published: boolean;
  created_at: string;
  response_count: number;
}