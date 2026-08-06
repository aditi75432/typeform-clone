// frontend/src/types/index.ts

/**
 * All supported question types in the form builder.
 *
 * - short_text: Single line text input
 * - long_text: Multi-line textarea
 * - email: Text input with email validation
 * - number: Numeric input
 * - multiple_choice: Radio-style choices
 * - dropdown: Select dropdown
 * - yes_no: Binary Yes/No
 * - rating: Star rating (1-5)
 * - checkbox: Multi-select checkboxes
 * - date: Date picker
 * - time: Time picker
 * - file_upload: File attachment input (bonus)
 */
export type QuestionType =
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'dropdown'
  | 'email'
  | 'number'
  | 'yes_no'
  | 'rating'
  | 'checkbox'
  | 'date'
  | 'time'
  | 'file_upload';

/**
 * A logic jump rule: if this question's answer matches `value`,
 * navigate to `targetQuestionId` instead of the next sequential question.
 * A jump with targetQuestionId === -1 means "submit the form immediately".
 */
export interface LogicJump {
  value: string;           // answer value that triggers this jump
  targetQuestionId: number | null; // destination question id (null = next)
}

/**
 * Represents a single question in a form.
 */
export interface Question {
  id?: number;
  form_id?: number;
  type: QuestionType;
  title: string;
  description: string | null;
  is_required: boolean;
  order: number;
  properties: Record<string, any>;
  // Logic jumps stored per-question (not persisted to backend — frontend-only for now)
  logic_jumps?: LogicJump[];
}

/**
 * Custom theme settings stored on the Form object.
 */
export interface FormTheme {
  bg_color: string;       // hex e.g. "#ffffff"
  accent_color: string;   // hex e.g. "#2563eb"
  text_color: string;     // hex
  font: string;           // e.g. "Inter"
}

/**
 * Represents a form with all its metadata and questions.
 */
export interface Form {
  id: number;
  title: string;
  is_published: boolean;
  owner_id?: number;
  created_at: string;
  updated_at?: string;
  questions: Question[];
  // Theme stored in form properties (serialised as JSON in backend)
  theme?: FormTheme;
}

/**
 * Lightweight form representation for the dashboard list.
 */
export interface FormListItem {
  id: number;
  title: string;
  is_published: boolean;
  created_at: string;
  response_count: number;
}

/**
 * Represents a respondent's submission to a form.
 */
export interface FormResponse {
  id: number;
  form_id: number;
  is_completed: boolean;
  submitted_at: string;
  answers: Answer[];
}

/**
 * A single answer provided by a respondent.
 */
export interface Answer {
  id: number;
  question_id: number;
  response_id: number;
  value: string;
}

/**
 * Analytics data for a form.
 */
export interface FormAnalytics {
  form_id: number;
  total_responses: number;
  completed_responses: number;
  completion_rate: number;
  questions_stats: QuestionStats[];
}

/**
 * Statistics for a specific question across all responses.
 */
export interface QuestionStats {
  question_id: number;
  question_title: string;
  answer_count: number;
  skip_count: number;
  value_distribution: Record<string, number>;
}

// Default theme applied when a form has no custom theme
export const DEFAULT_THEME: FormTheme = {
  bg_color: '#ffffff',
  accent_color: '#2563eb',
  text_color: '#111827',
  font: 'Inter',
};
