// frontend/src/app/results/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Form, Question } from '@/types';
import { Loader2, ArrowLeft, Download, Table, FileText } from 'lucide-react';

// We need an interface for the API response shape we defined in Python
interface AnswerResponse {
  id: number;
  question_id: number;
  value: string;
}

interface FormSubmissionResponse {
  id: number;
  form_id: number;
  is_completed: boolean;
  submitted_at: string;
  answers: AnswerResponse[];
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormSubmissionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // We need both the form (for the question columns) and the responses (for the rows)
        const [formData, responsesData] = await Promise.all([
          api.getForm(formId),
          api.getResponses(formId)
        ]);
        
        // Ensure questions are in the correct order for the table headers
        formData.questions.sort((a: Question, b: Question) => a.order - b.order);
        
        setForm(formData);
        setResponses(responsesData);
      } catch (err: any) {
        setError("Failed to load results. " + err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (formId) fetchData();
  }, [formId]);

  // BONUS FEATURE: Export to CSV
  const handleExportCSV = () => {
    if (!form || responses.length === 0) return;

    // 1. Create the Header Row
    const headers = ['Submission Date', 'Status', ...form.questions.map(q => `"${q.title.replace(/"/g, '""')}"`)];
    
    // 2. Create the Data Rows
    const rows = responses.map(response => {
      const date = new Date(response.submitted_at).toLocaleString();
      const status = response.is_completed ? 'Completed' : 'Partial';
      
      const answerColumns = form.questions.map(question => {
        // Find the answer that matches this column's question_id
        const answer = response.answers.find(a => a.question_id === question.id);
        const val = answer ? answer.value : '';
        // Escape quotes for CSV formatting
        return `"${val.replace(/"/g, '""')}"`;
      });

      return [date, status, ...answerColumns].join(',');
    });

    // 3. Combine and trigger download
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${form.title}_responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="h-14 border-b bg-white flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/')} className="p-2 hover:bg-gray-100 rounded-md transition-colors">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div>
            <h1 className="font-medium text-sm text-gray-900">{form.title}</h1>
            <p className="text-xs text-gray-500">Results</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push(`/builder/${form.id}`)}
            className="px-4 py-1.5 text-sm font-medium border border-gray-200 text-gray-700 bg-white rounded-md hover:bg-gray-50 transition-colors"
          >
            Edit Form
          </button>
          <button 
            onClick={handleExportCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-hidden flex flex-col">
        <div className="mb-6 flex items-center gap-2">
          <Table className="w-5 h-5 text-gray-400" />
          <h2 className="text-xl font-light text-gray-900">{responses.length} Responses</h2>
        </div>

        {responses.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-gray-200 border-dashed">
            <FileText className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No responses yet</h3>
            <p className="text-gray-500 text-sm">Share your form to start collecting data.</p>
            <button 
              onClick={() => router.push(`/to/${form.id}`)}
              className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 text-sm font-medium rounded-md hover:bg-blue-100 transition-colors"
            >
              View live form
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 overflow-hidden flex flex-col">
            <div className="overflow-x-auto overflow-y-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 bg-gray-50 uppercase sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="px-6 py-4 font-medium min-w-[150px]">Date</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    {form.questions.map((q) => (
                      <th key={q.id} className="px-6 py-4 font-medium min-w-[200px] truncate max-w-xs" title={q.title}>
                        {q.title || 'Untitled Question'}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {responses.map((response) => (
                    <tr key={response.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {new Date(response.submitted_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          response.is_completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {response.is_completed ? 'Completed' : 'Partial'}
                        </span>
                      </td>
                      {form.questions.map((q) => {
                        // Find the answer for this specific cell
                        const answer = response.answers.find(a => a.question_id === q.id);
                        return (
                          <td key={q.id} className="px-6 py-4 text-gray-900 break-words max-w-xs">
                            {answer ? answer.value : <span className="text-gray-300 italic">Skipped</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}