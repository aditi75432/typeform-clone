// frontend/src/app/results/[id]/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Form, Question } from '@/types';
import { useToast } from '@/components/Toast';
import { useAppTheme } from '@/components/ThemeProvider';
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  Download,
  Table as TableIcon,
  FileText,
  BarChart3,
  ListChecks,
  Eye,
  X,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Moon,
  Sun,
} from 'lucide-react';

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
  const { toast } = useToast();
  const { isDark, toggle: toggleDark } = useAppTheme();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormSubmissionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>('summary');
  const [drillResponse, setDrillResponse] = useState<FormSubmissionResponse | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formData, responsesData] = await Promise.all([
          api.getForm(formId),
          api.getResponses(formId),
        ]);
        formData.questions.sort((a: Question, b: Question) => a.order - b.order);
        setForm(formData);
        setResponses(responsesData);
      } catch (err: any) {
        setError('Failed to load results. ' + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    if (formId) fetchData();
  }, [formId]);

  const completedCount = useMemo(
    () => responses.filter((r) => r.is_completed).length,
    [responses]
  );
  const completionRate = responses.length
    ? Math.round((completedCount / responses.length) * 100)
    : 0;

  const partialCount = responses.length - completedCount;

  const handleExportCSV = () => {
    if (!form || responses.length === 0) return;
    const headers = [
      'Submission Date',
      'Status',
      ...form.questions.map((q) => `"${q.title.replace(/"/g, '""')}"`),
    ];
    const rows = responses.map((response) => {
      const date = new Date(response.submitted_at).toLocaleString();
      const status = response.is_completed ? 'Completed' : 'Partial';
      const answerColumns = form.questions.map((question) => {
        const answer = response.answers.find((a) => a.question_id === question.id);
        const val = answer ? answer.value : '';
        return `"${val.replace(/"/g, '""')}"`;
      });
      return [date, status, ...answerColumns].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${form.title}_responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast('CSV downloaded');
  };

  const drillIndex = drillResponse ? responses.indexOf(drillResponse) : -1;

  if (isLoading || !form) {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
        <Loader2 className="w-7 h-7 animate-spin" style={{ color: 'var(--border)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--surface)', color: 'var(--fg)' }}>
      {/* Top Navigation */}
      <header
        className="h-14 border-b flex items-center justify-between px-4 shrink-0 sticky top-0 z-30"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-md transition-colors hover:opacity-70 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </button>
          <div className="w-7 h-7 rounded-md bg-[#262627] flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold text-sm truncate" style={{ color: 'var(--fg)' }}>
              {form.title}
            </h1>
          </div>
        </div>

        {/* Center tabs */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => router.push(`/builder/${form.id}`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Create
          </button>
          <span
            className="px-4 py-1.5 text-sm font-semibold border-b-2"
            style={{ color: 'var(--fg)', borderColor: 'var(--fg)' }}
          >
            Results
          </span>
          <button
            onClick={() => router.push(`/builder/${form.id}/connect`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Connect
          </button>
          <button
            onClick={() => router.push(`/builder/${form.id}/share`)}
            className="px-4 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            Share
          </button>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={toggleDark}
            className="p-2 rounded-md transition-colors hover:opacity-70"
            aria-label={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark
              ? <Sun className="w-4 h-4" style={{ color: 'var(--muted)' }} />
              : <Moon className="w-4 h-4" style={{ color: 'var(--muted)' }} />}
          </button>
          <button
            onClick={() => window.open(`/to/${form.id}?preview=1`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">View form</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </header>

      {/* Stat cards */}
      <div className="px-6 lg:px-10 pt-8 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total responses" value={responses.length.toString()} isDark={isDark} />
          <StatCard label="Completed" value={completedCount.toString()} isDark={isDark} accent="#22c55e" />
          <StatCard label="Partial" value={partialCount.toString()} isDark={isDark} accent="#f59e0b" />
          <StatCard
            label="Completion rate"
            value={`${completionRate}%`}
            bar={completionRate}
            isDark={isDark}
            accent="#2563eb"
          />
        </div>

        {/* View toggle */}
        <div
          className="inline-flex items-center gap-1 p-1 border rounded-lg mb-6"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <ToggleButton
            active={view === 'summary'}
            onClick={() => setView('summary')}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Summary"
            isDark={isDark}
          />
          <ToggleButton
            active={view === 'responses'}
            onClick={() => setView('responses')}
            icon={<ListChecks className="w-4 h-4" />}
            label="Responses"
            isDark={isDark}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-6 lg:px-10 pb-12 max-w-6xl mx-auto w-full">
        {responses.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-2xl border py-20"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <FileText className="w-7 h-7" style={{ color: 'var(--muted)' }} />
            </div>
            <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--fg)' }}>
              No responses yet
            </h3>
            <p className="text-sm mb-5" style={{ color: 'var(--muted)' }}>
              Share your form to start collecting data.
            </p>
            <button
              onClick={() => window.open(`/to/${form.id}?preview=1`, '_blank')}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }}
            >
              View live form
            </button>
          </div>
        ) : view === 'summary' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {form.questions.map((q, i) => (
              <QuestionSummaryCard key={q.id} index={i} question={q} responses={responses} isDark={isDark} />
            ))}
          </div>
        ) : (
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div
              className="flex items-center gap-2 px-6 py-4 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <TableIcon className="w-4 h-4" style={{ color: 'var(--muted)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                All responses
              </h2>
              <span className="ml-auto text-xs" style={{ color: 'var(--muted)' }}>
                {responses.length} total
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead
                  className="text-xs uppercase sticky top-0 z-10"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--muted)' }}
                >
                  <tr>
                    <th className="px-6 py-3 font-semibold min-w-[140px]">Date</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    {form.questions.map((q) => (
                      <th
                        key={q.id}
                        className="px-6 py-3 font-semibold min-w-[200px] truncate max-w-xs"
                        title={q.title}
                      >
                        {q.title || 'Untitled Question'}
                      </th>
                    ))}
                    <th className="px-6 py-3 font-semibold">View</th>
                  </tr>
                </thead>
                <tbody>
                  {responses.map((response) => (
                    <tr
                      key={response.id}
                      className="transition-colors"
                      style={{ borderTop: `1px solid var(--border)` }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                        {new Date(response.submitted_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
                          style={
                            response.is_completed
                              ? { backgroundColor: 'rgba(34,197,94,0.15)', color: '#16a34a' }
                              : { backgroundColor: 'rgba(245,158,11,0.15)', color: '#d97706' }
                          }
                        >
                          {response.is_completed ? (
                            <Check className="w-3 h-3" strokeWidth={3} />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {response.is_completed ? 'Completed' : 'Partial'}
                        </span>
                      </td>
                      {form.questions.map((q) => {
                        const answer = response.answers.find((a) => a.question_id === q.id);
                        return (
                          <td key={q.id} className="px-6 py-4 break-words max-w-xs" style={{ color: 'var(--fg)' }}>
                            {answer ? (
                              <span className="line-clamp-2">{answer.value}</span>
                            ) : (
                              <span className="italic" style={{ color: 'var(--border)' }}>
                                Skipped
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setDrillResponse(response)}
                          className="p-1.5 rounded-md transition-colors hover:opacity-70"
                          style={{ color: 'var(--muted)' }}
                          title="View full response"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Response Drill-down Modal */}
      <AnimatePresence>
        {drillResponse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={(e) => { if (e.target === e.currentTarget) setDrillResponse(null); }}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col border"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              {/* Modal header */}
              <div
                className="flex items-center justify-between px-6 py-4 border-b shrink-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                    Response #{drillResponse.id}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {new Date(drillResponse.submitted_at).toLocaleString()} &middot;{' '}
                    <span style={{ color: drillResponse.is_completed ? '#16a34a' : '#d97706' }}>
                      {drillResponse.is_completed ? 'Completed' : 'Partial'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => drillIndex > 0 && setDrillResponse(responses[drillIndex - 1])}
                    disabled={drillIndex <= 0}
                    className="p-1.5 rounded-md transition-colors hover:opacity-70 disabled:opacity-30"
                    style={{ color: 'var(--muted)' }}
                    aria-label="Previous response"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                    {drillIndex + 1} / {responses.length}
                  </span>
                  <button
                    onClick={() => drillIndex < responses.length - 1 && setDrillResponse(responses[drillIndex + 1])}
                    disabled={drillIndex >= responses.length - 1}
                    className="p-1.5 rounded-md transition-colors hover:opacity-70 disabled:opacity-30"
                    style={{ color: 'var(--muted)' }}
                    aria-label="Next response"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDrillResponse(null)}
                    className="p-1.5 rounded-md transition-colors ml-1 hover:opacity-70"
                    style={{ color: 'var(--muted)' }}
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Answers */}
              <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
                {form.questions.map((q, i) => {
                  const answer = drillResponse.answers.find((a) => a.question_id === q.id);
                  return (
                    <div key={q.id}>
                      <div className="flex items-center gap-1.5 text-blue-600 text-xs font-bold mb-1">
                        <span>{i + 1}</span>
                        <span className="font-normal">&rarr;</span>
                      </div>
                      <p className="text-sm font-medium mb-1.5 leading-snug" style={{ color: 'var(--fg)' }}>
                        {q.title || 'Untitled question'}
                      </p>
                      {answer ? (
                        <div
                          className="text-sm rounded-lg px-4 py-3 leading-relaxed"
                          style={{ backgroundColor: 'var(--surface)', color: 'var(--fg)' }}
                        >
                          {answer.value}
                        </div>
                      ) : (
                        <div
                          className="text-sm italic rounded-lg px-4 py-3"
                          style={{ backgroundColor: 'var(--surface)', color: 'var(--border)' }}
                        >
                          Skipped
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  bar,
  accent = '#2563eb',
  isDark,
}: {
  label: string;
  value: string;
  bar?: number;
  accent?: string;
  isDark: boolean;
}) {
  return (
    <div
      className="rounded-2xl px-5 py-4 border"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
    >
      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
        {label}
      </p>
      <p className="text-3xl font-light mt-1 mb-2" style={{ color: 'var(--fg)' }}>
        {value}
      </p>
      {bar !== undefined && (
        <div
          className="h-1.5 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${bar}%`, backgroundColor: accent }}
          />
        </div>
      )}
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  icon,
  label,
  isDark,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  isDark: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
      style={
        active
          ? { backgroundColor: 'var(--accent)', color: isDark ? 'var(--bg)' : '#ffffff' }
          : { color: 'var(--muted)' }
      }
    >
      {icon}
      {label}
    </button>
  );
}

function QuestionSummaryCard({
  index,
  question,
  responses,
  isDark,
}: {
  index: number;
  question: Question;
  responses: FormSubmissionResponse[];
  isDark: boolean;
}) {
  const answers = responses
    .map((r) => r.answers.find((a) => a.question_id === question.id)?.value)
    .filter((v): v is string => !!v && v.trim() !== '');

  const isChoice = ['multiple_choice', 'dropdown', 'yes_no'].includes(question.type);
  const isNumeric = ['number', 'rating'].includes(question.type);

  const counts: Record<string, number> = {};
  if (isChoice) {
    const known: string[] =
      question.type === 'yes_no'
        ? ['Yes', 'No']
        : (question.properties.choices as string[]) || [];
    known.forEach((k) => (counts[k] = 0));
    answers.forEach((a) => { counts[a] = (counts[a] || 0) + 1; });
  }

  const numericAvg =
    isNumeric && answers.length
      ? (answers.reduce((sum, a) => sum + (parseFloat(a) || 0), 0) / answers.length).toFixed(1)
      : null;

  const maxCount = Math.max(...Object.values(counts), 1);

  return (
    <div
      className="rounded-2xl p-6 border"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-1.5 text-blue-600 font-bold text-xs mb-1.5">
        <span>{index + 1}</span>
        <span className="font-normal">&rarr;</span>
      </div>
      <h3 className="text-base font-medium mb-1 leading-snug" style={{ color: 'var(--fg)' }}>
        {question.title || 'Untitled question'}
      </h3>
      <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
        {answers.length} {answers.length === 1 ? 'answer' : 'answers'}
        <span className="mx-1.5">&middot;</span>
        <span className="capitalize">{question.type.replace(/_/g, ' ')}</span>
        {question.is_required && (
          <>
            <span className="mx-1.5">&middot;</span>
            <span className="text-blue-500">Required</span>
          </>
        )}
      </p>

      {isChoice ? (
        <div className="space-y-3">
          {Object.entries(counts).map(([label, count]) => {
            const pct = answers.length ? Math.round((count / answers.length) * 100) : 0;
            const isMax = count === maxCount && count > 0;
            return (
              <div key={label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span
                    className="truncate pr-2"
                    style={{ color: 'var(--fg)', fontWeight: isMax ? 500 : 400 }}
                  >
                    {label}
                  </span>
                  <span className="shrink-0 tabular-nums" style={{ color: 'var(--muted)' }}>
                    {count} &middot; {pct}%
                  </span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--surface)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: isMax ? '#2563eb' : 'rgba(37,99,235,0.3)' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : isNumeric ? (
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-light" style={{ color: 'var(--fg)' }}>
            {numericAvg ?? '—'}
          </span>
          <span className="text-sm" style={{ color: 'var(--muted)' }}>average</span>
          {question.type === 'rating' && (
            <span className="text-sm" style={{ color: 'var(--border)' }}>/ 5</span>
          )}
        </div>
      ) : answers.length === 0 ? (
        <p className="text-sm italic" style={{ color: 'var(--border)' }}>No answers yet</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {answers.slice(0, 8).map((a, i) => (
            <div
              key={i}
              className="text-sm rounded-lg px-3 py-2 leading-snug"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--fg)' }}
            >
              {a}
            </div>
          ))}
          {answers.length > 8 && (
            <p className="text-xs pt-1" style={{ color: 'var(--muted)' }}>
              + {answers.length - 8} more
            </p>
          )}
        </div>
      )}
    </div>
  );
}
