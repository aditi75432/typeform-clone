// frontend/src/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { FormListItem } from '@/types';
import { Plus, FileText, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [forms, setForms] = useState<FormListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Fetch the user's forms when the component mounts
  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const data = await api.getForms();
      setForms(data);
    } catch (error) {
      console.error('Failed to fetch forms:', error);
      alert('Could not load your workspace.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateForm = async () => {
    setIsCreating(true);
    try {
      // Create a form with a default title
      const newForm = await api.createForm({ title: 'My New Form' });
      // Redirect the user to the builder for this new form
      router.push(`/builder/${newForm.id}`);
    } catch (error) {
      console.error('Failed to create form:', error);
      alert('Could not create a new form.');
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-light text-gray-900">My Workspace</h1>
        <button
          onClick={handleCreateForm}
          disabled={isCreating}
          className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Create Form
        </button>
      </div>

      {forms.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-gray-200 border-dashed">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No forms yet</h3>
          <p className="text-gray-500 mb-4">Create your first form to start collecting responses.</p>
          <button
            onClick={handleCreateForm}
            className="text-sm font-medium text-black hover:underline"
          >
            Create a form
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {forms.map((form) => (
            <div
              key={form.id}
              className="group bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-gray-500">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
              <h3 className="font-medium text-gray-900 truncate mb-1">{form.title}</h3>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-6">
                <span className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${form.is_published ? 'bg-green-500' : 'bg-gray-300'}`} />
                  {form.is_published ? 'Published' : 'Draft'}
                </span>
                <span>•</span>
                <span>{new Date(form.created_at).toLocaleDateString()}</span>
              </div>
              
              {/* Action Buttons: Edit Form and Responses Link */}
              <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                <button 
                  onClick={() => router.push(`/builder/${form.id}`)}
                  className="text-sm font-medium text-gray-600 hover:text-black transition-colors"
                >
                  Edit Form
                </button>
                <button 
                  onClick={() => router.push(`/results/${form.id}`)}
                  className="text-sm font-medium flex items-center gap-1 bg-blue-50 text-blue-600 px-3 py-1.5 rounded hover:bg-blue-100 transition-colors"
                >
                  {form.response_count} Responses
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}