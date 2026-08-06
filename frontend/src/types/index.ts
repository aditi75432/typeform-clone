// frontend/src/types/index.ts

/**
 * All supported question types in the form builder.
 * Each type has a specific input component and validation rules.
 * 
 * - short_text: Single line text input (max ~100 characters)
 * - long_text: Multi-line textarea for longer responses
 * - email: Text input with email validation
 * - number: Input that accepts numeric values
 * - multiple_choice: Radio buttons with selectable options
 * - dropdown: Select dropdown with multiple options
 * - yes_no: Binary choice (Yes/No)
 * - rating: Star or numeric rating scale (1-5)
 * - checkbox: Multiple selection checkboxes
 * - date: Date picker input
 * - time: Time picker input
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
 * A single logic jump rule: if this question's answer matches `value`,
 * jump to `target_question_id` instead of the next sequential question.
 * target_question_id of null means "end the form / go to thank-you screen".
 */
export interface LogicJump {
  condition: 'equals' | 'not_equals' | 'contains' | 'answered' | 'not_answered';
  value: string;                    // The value to compare against
  target_question_id: number | null; // null = submit/end form
}

/**
 * Custom per-form visual theme (colors, fonts, background).
 */
export interface FormThemeSettings {
  backgroundColor: string;   // Hex color for form background
  questionColor: string;     // Hex color for question text
  buttonColor: string;       // Hex color for CTA / OK button
  fontFamily: string;        // CSS font family name
}

/**
 * Represents a single question in a form.
 * Questions are stored in order and contain type-specific properties in the properties field.
 * 
 * The id field is optional because newly created questions don't have a database ID
 * until the first save. The backend generates IDs on the first sync.
 */
export interface Question {
  id?: number;                        // Database ID (undefined for newly created questions)
  form_id?: number;                   // Which form this question belongs to
  type: QuestionType;                 // Type of input control to render
  title: string;                      // The question text displayed to respondents
  description: string | null;         // Optional subtitle/help text
  is_required: boolean;               // Whether answer is mandatory
  order: number;                      // Sequence position in the form (0-indexed)
  properties: Record<string, any>;    // Type-specific configuration:
                                      // - multiple_choice: { choices: ["Option 1", "Option 2"] }
                                      // - dropdown: { choices: ["Item 1", "Item 2"] }
                                      // - rating: { scale: 5 }
  logic_jumps?: LogicJump[];          // Conditional branching rules for this question
}

/**
 * Represents a form with all its metadata and questions.
 * This is the core entity that creators work with in the builder.
 */
export interface Form {
  id: number;                   // Database ID
  title: string;                // Form name
  is_published: boolean;        // Whether form is accepting responses
  owner_id?: number;            // User ID of form creator
  created_at: string;           // ISO timestamp of creation
  updated_at?: string;          // ISO timestamp of last update
  questions: Question[];        // All questions in order
  theme?: FormThemeSettings;    // Optional custom visual theme
}

/**
 * Lightweight form representation for the dashboard list.
 * Contains only essential metadata and response count for display.
 */
export interface FormListItem {
  id: number;
  title: string;
  is_published: boolean;
  created_at: string;
  response_count: number;       // Number of responses submitted to this form
}

/**
 * Represents a respondent's submission (response) to a form.
 * One FormResponse can contain multiple Answer records (one per question).
 */
export interface FormResponse {
  id: number;
  form_id: number;
  is_completed: boolean;        // True if respondent clicked submit on last question
  submitted_at: string;         // ISO timestamp
  answers: Answer[];
}

/**
 * A single answer provided by a respondent to a specific question.
 * The value is always stored as a string; parsing based on question type happens client-side.
 */
export interface Answer {
  id: number;
  question_id: number;
  response_id: number;
  value: string;                // Text representation of answer
}

/**
 * Analytics data for a form including completion rate and per-question statistics.
 */
export interface FormAnalytics {
  form_id: number;
  total_responses: number;
  completed_responses: number;
  completion_rate: number;      // Percentage (0-100)
  questions_stats: QuestionStats[];
}

/**
 * Statistics for a specific question across all responses.
 */
export interface QuestionStats {
  question_id: number;
  question_title: string;
  answer_count: number;         // How many respondents answered this
  skip_count: number;           // How many skipped (only for optional questions)
  value_distribution: Record<string, number>;  // Count of each answer value
}
