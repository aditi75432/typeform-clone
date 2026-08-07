// frontend/src/lib/api.ts

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * A generic fetch wrapper to handle JSON parsing and error throwing consistently.
 */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `API request failed with status ${response.status}`);
  }

  return response.json();
}

// Export specific API calls as clean functions
export const api = {
  // ===== FORM CRUD =====
  // Retrieve all forms for the logged-in user
  // Returns array of forms with metadata and response counts
  getForms: () => fetchAPI('/forms'),
  
  // Retrieve a specific form with all its questions
  // Questions are sorted by order property
  getForm: (id: number | string) => fetchAPI(`/forms/${id}`),
  
  // Create a new empty form
  // Returns the created form object with auto-generated ID
  createForm: (data: { title: string }) => 
    fetchAPI('/forms', { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
  
  // Update form metadata (title, publish status)
  // Only sends fields that are being changed
  updateForm: (id: number, data: any) => 
    fetchAPI(`/forms/${id}`, { 
      method: 'PUT', 
      body: JSON.stringify(data) 
    }),
  
  // Delete entire form and all associated responses
  // This is permanent and cannot be undone
  deleteForm: (id: number) => 
    fetchAPI(`/forms/${id}`, { 
      method: 'DELETE' 
    }),
  
  // ===== QUESTION MANAGEMENT =====
  // Bulk sync all questions for a form (Bulk Sync Pattern)
  // Send complete list of questions; backend replaces all old ones
  // This prevents race conditions and simplifies state management
  syncQuestions: (formId: number, questions: any[]) => 
    fetchAPI(`/forms/${formId}/questions`, { 
      method: 'PUT', 
      body: JSON.stringify(questions) 
    }),
  
  // ===== RESPONDENT SUBMISSIONS =====
  // Submit a completed or partial form response
  // Returns the response object with auto-generated ID and timestamp
  submitResponse: (formId: number, data: any) => 
    fetchAPI(`/forms/${formId}/responses`, { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),

  // Update an existing partial response, including its completion status and answers
  updateResponse: (formId: number, responseId: number, data: any) =>
    fetchAPI(`/forms/${formId}/responses/${responseId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  // Retrieve all responses for a specific form
  // Each response includes its answers
  getResponses: (formId: number) => 
    fetchAPI(`/forms/${formId}/responses`),
  
  // ===== ANALYTICS (BONUS) =====
  // Get detailed analytics for a form
  // Includes completion rate, per-question statistics, and value distributions
  getAnalytics: (formId: number) => 
    fetchAPI(`/forms/${formId}/analytics`),
  
  // ===== EXPORT (BONUS) =====
  // Get CSV export of all responses
  // Returns object with csv_data string and filename
  exportResponsesToCSV: (formId: number) => 
    fetchAPI(`/forms/${formId}/export-csv`),
};
