// frontend/src/lib/api.ts

const API_BASE_URL = 'http://localhost:8000';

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
  // Form CRUD
  getForms: () => fetchAPI('/forms'),
  getForm: (id: number | string) => fetchAPI(`/forms/${id}`),
  createForm: (data: { title: string }) => fetchAPI('/forms', { method: 'POST', body: JSON.stringify(data) }),
  updateForm: (id: number, data: any) => fetchAPI(`/forms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteForm: (id: number) => fetchAPI(`/forms/${id}`, { method: 'DELETE' }),
  
  // Sync all questions at once (our Bulk Sync strategy)
  syncQuestions: (formId: number, questions: any[]) => 
    fetchAPI(`/forms/${formId}/questions`, { method: 'PUT', body: JSON.stringify(questions) }),
  
  // Responses
  submitResponse: (formId: number, data: any) => 
    fetchAPI(`/forms/${formId}/responses`, { method: 'POST', body: JSON.stringify(data) }),
  getResponses: (formId: number) => fetchAPI(`/forms/${formId}/responses`),
};