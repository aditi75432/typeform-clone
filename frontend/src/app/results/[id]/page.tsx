// frontend/src/app/results/[id]/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Form, Question } from '@/types';
import {
  Loader2,
  ChevronLeft,
  Download,
  Table as TableIcon,
  FileText,
  BarChart3,
  ListChecks,
  Eye,
} from 'lucide-react';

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

type ViewMode = 'summary' | 'responses';

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormSubmissionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>('summary');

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

  // Completion rate for the header stat cards
  const completedCount = useMemo(
    () => responses.filter((r) => r.is_completed).length,
    [responses]
  );
  const completionRate = responses.length
    ? Math.round((completedCount / responses.length) * 100)
    : 0;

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
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-7 h-7 animate-spin text-gray-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      {/* Top Navigation */}
      <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4 shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button onClick={() => router.push('/')} className="p-2 hover:bg-gray-100 rounded-md transition-colors shrink-0">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div className="w-7 h-7 rounded-md bg-[#262627] flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold text-sm text-[#262627] truncate">{form.title}</h1>
          </div>
        </div>

        {/* Center tabs */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => router.push(`/builder/${form.id}`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Create
          </button>
          <span className="px-4 py-1.5 text-sm font-semibold text-[#262627] border-b-2 border-[#262627]">
            Results
          </span>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={() => window.open(`/to/${form.id}`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">View form</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold bg-[#262627] text-white rounded-md hover:bg-black transition-colors disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </header>

      {/* Stat cards */}
      <div className="px-6 lg:px-10 pt-8 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Total responses" value={responses.length.toString()} />
          <StatCard label="Completed" value={completedCount.toString()} />
          <StatCard label="Completion rate" value={`${completionRate}%`} />
        </div>

        {/* View toggle */}
        <div className="inline-flex items-center gap-1 p-1 bg-white border border-gray-200 rounded-lg mb-6">
          <ToggleButton
            active={view === 'summary'}
            onClick={() => setView('summary')}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Summary"
          />
          <ToggleButton
            active={view === 'responses'}
            onClick={() => setView('responses')}
            icon={<ListChecks className="w-4 h-4" />}
            label="Responses"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 px-6 lg:px-10 pb-12 max-w-6xl mx-auto w-full">
        {responses.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-200 py-20">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <FileText className="w-7 h-7 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-[#262627] mb-1">No responses yet</h3>
            <p className="text-gray-500 text-sm mb-5">Share your form to start collecting data.</p>
            <button
              onClick={() => window.open(`/to/${form.id}`, '_blank')}
              className="px-5 py-2.5 bg-[#262627] text-white text-sm font-semibold rounded-lg hover:bg-black transition-colors"
            >
              View live form
            </button>
          </div>
        ) : view === 'summary' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {form.questions.map((q, i) => (
              <QuestionSummaryCard key={q.id} index={i} question={q} responses={responses} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
              <TableIcon className="w-4 h-4 text-gray-400" />
              <h2 className="text-sm font-semibold text-[#262627]">All responses</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 bg-gray-50 uppercase sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3 font-semibold min-w-[140px]">Date</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    {form.questions.map((q) => (
                      <th key={q.id} className="px-6 py-3 font-semibold min-w-[200px] truncate max-w-xs" title={q.title}>
                        {q.title || 'Untitled Question'}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {responses.map((response) => (
                    <tr key={response.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {new Date(response.submitted_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          response.is_completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {response.is_completed ? 'Completed' : 'Partial'}
                        </span>
                      </td>
                      {form.questions.map((q) => {
                        // Find the answer for this specific cell
                        const answer = response.answers.find(a => a.question_id === q.id);
                        return (
                          <td key={q.id} className="px-6 py-4 text-[#262627] break-words max-w-xs">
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-light text-[#262627] mt-1">{value}</p>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
        active ? 'bg-[#262627] text-white' : 'text-gray-500 hover:text-[#262627]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// Renders a per-question summary. Choice-based questions get a bar breakdown,
// numeric/rating gets an average, and text questions list recent answers.
function QuestionSummaryCard({
  index,
  question,
  responses,
}: {
  index: number;
  question: Question;
  responses: FormSubmissionResponse[];
}) {
  const answers = responses
    .map((r) => r.answers.find((a) => a.question_id === question.id)?.value)
    .filter((v): v is string => !!v && v.trim() !== '');

  const isChoice = ['multiple_choice', 'dropdown', 'yes_no'].includes(question.type);
  const isNumeric = ['number', 'rating'].includes(question.type);

  // Build counts for choice-based questions
  const counts: Record<string, number> = {};
  if (isChoice) {
    const known: string[] =
      question.type === 'yes_no'
        ? ['Yes', 'No']
        : (question.properties.choices as string[]) || [];
    known.forEach((k) => (counts[k] = 0));
    answers.forEach((a) => {
      counts[a] = (counts[a] || 0) + 1;
    });
  }

  const numericAvg =
    isNumeric && answers.length
      ? (
          answers.reduce((sum, a) => sum + (parseFloat(a) || 0), 0) / answers.length
        ).toFixed(1)
      : null;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <div className="flex items-center gap-1.5 text-blue-600 font-bold text-xs mb-1.5">
        <span>{index + 1}</span>
        <span className="font-normal">&rarr;</span>
      </div>
      <h3 className="text-base font-medium text-[#262627] mb-1 leading-snug">
        {question.title || 'Untitled question'}
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        {answers.length} {answers.length === 1 ? 'answer' : 'answers'}
        <span className="mx-1.5">&middot;</span>
        <span className="capitalize">{question.type.replace('_', ' ')}</span>
      </p>

      {isChoice ? (
        <div className="space-y-3">
          {Object.entries(counts).map(([label, count]) => {
            const pct = answers.length ? Math.round((count / answers.length) * 100) : 0;
            return (
              <div key={label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-[#262627] truncate pr-2">{label}</span>
                  <span className="text-gray-400 shrink-0">
                    {count} &middot; {pct}%
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : isNumeric ? (
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-light text-[#262627]">{numericAvg ?? '—'}</span>
          <span className="text-sm text-gray-400">average</span>
        </div>
      ) : answers.length === 0 ? (
        <p className="text-sm text-gray-300 italic">No answers yet</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {answers.slice(0, 8).map((a, i) => (
            <div
              key={i}
              className="text-sm text-[#262627] bg-gray-50 rounded-lg px-3 py-2 leading-snug"
            >
              {a}
            </div>
          ))}
          {answers.length > 8 && (
            <p className="text-xs text-gray-400 pt-1">+ {answers.length - 8} more</p>
          )}
        </div>
      )}
    </div>
  );
}
