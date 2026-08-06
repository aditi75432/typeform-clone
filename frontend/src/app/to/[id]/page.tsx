// frontend/src/app/to/[id]/page.tsx
'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Form, FormTheme, LogicJump, DEFAULT_THEME } from '@/types';
import { FormQuestion } from '@/components/FormQuestion';
import { Loader2, ChevronUp, ChevronDown, Lock } from 'lucide-react';

// ─── Client-side validation ────────────────────────────────────────────────
function validateAnswer(question: any, value: string): string | null {
  const v = value.trim();
  if (question.is_required && !v) return 'This question requires an answer.';
  if (!v) return null;
  if (question.type === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address.';
  }
  if (question.type === 'number') {
    if (isNaN(Number(v))) return 'Please enter a valid number.';
  }
  if (question.type === 'file_upload') {
    if (!v.startsWith('[FILE]:')) return 'Please select a file to upload.';
  }
  return null;
}

// ─── Logic jump resolver ───────────────────────────────────────────────────
function resolveJump(question: any, answer: string): number | null | 'submit' {
  const jumps: LogicJump[] = question.logic_jumps ?? question.properties?._logic_jumps ?? [];
  for (const jump of jumps) {
    if (jump.value && answer.trim() === jump.value.trim()) {
      if (jump.targetQuestionId === -1) return 'submit';
      return jump.targetQuestionId ?? null;
    }
  }
  return null; // no match → proceed normally
}

export default function RespondentFlow() {
  const params = useParams();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
  const [theme, setTheme] = useState<FormTheme>(DEFAULT_THEME);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUnpublished, setIsUnpublished] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [direction, setDirection] = useState(1);

  // Track the partial-save debounce timer
  const partialSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const partialResponseId = useRef<number | null>(null);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await api.getForm(formId);
        data.questions.sort((a: any, b: any) => a.order - b.order);
        // Re-hydrate logic_jumps from stored properties
        data.questions = data.questions.map((q: any) => ({
          ...q,
          logic_jumps: q.logic_jumps ?? q.properties?._logic_jumps ?? [],
        }));
        if (!data.is_published) {
          setIsUnpublished(true);
          setIsLoading(false);
          return;
        }
        setForm(data);
        // Build theme: stored in form.theme or form.properties.theme
        const t = data.theme ?? data.properties?.theme ?? DEFAULT_THEME;
        setTheme(t);
      } catch {
        setError('This form does not exist or has been removed.');
      } finally {
        setIsLoading(false);
      }
    };
    if (formId) fetchForm();
  }, [formId]);

  // ─── Partial-response save (debounced) ────────────────────────────────────
  const savePartial = useCallback(
    (currentAnswers: Record<number, string>) => {
      if (!form) return;
      if (partialSaveTimer.current) clearTimeout(partialSaveTimer.current);
      partialSaveTimer.current = setTimeout(async () => {
        const formattedAnswers = Object.entries(currentAnswers)
          .filter(([, v]) => v.trim() !== '')
          .map(([qId, value]) => ({ question_id: Number(qId), value }));
        if (formattedAnswers.length === 0) return;
        try {
          await api.submitResponse(form.id, {
            is_completed: false,
            answers: formattedAnswers,
          });
        } catch {
          // Silently ignore partial-save errors — user still finishes the form
        }
      }, 2000);
    },
    [form]
  );

  const handleAnswerChange = (val: string) => {
    if (!form || !form.questions[currentIndex]) return;
    const qId = form.questions[currentIndex].id as number;
    const next = { ...answers, [qId]: val };
    setAnswers(next);
    if (validationError) setValidationError(null);
    savePartial(next);
  };

  const handleNext = useCallback(async () => {
    if (!form || !form.questions[currentIndex]) return;
    const currentQuestion = form.questions[currentIndex];
    const currentAnswer = answers[currentQuestion.id as number] || '';

    const err = validateAnswer(currentQuestion, currentAnswer);
    if (err) {
      setValidationError(err);
      setShakeTrigger((n) => n + 1);
      return;
    }
    setValidationError(null);

    // ─── Logic jump resolution ───────────────────────────────────────────
    const jumpResult = resolveJump(currentQuestion, currentAnswer);

    if (jumpResult === 'submit') {
      // Submit immediately
      await doSubmit(true);
      return;
    }

    if (jumpResult !== null) {
      // Find the target question by id
      const targetIdx = form.questions.findIndex((q) => q.id === jumpResult);
      if (targetIdx !== -1) {
        setDirection(1);
        setCurrentIndex(targetIdx);
        return;
      }
    }

    // Normal sequential flow
    setDirection(1);
    if (currentIndex < form.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      await doSubmit(true);
    }
  }, [form, currentIndex, answers]);

  const doSubmit = async (completed: boolean) => {
    if (!form) return;
    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers)
        .filter(([, v]) => v.trim() !== '')
        .map(([qId, value]) => ({ question_id: Number(qId), value }));
      await api.submitResponse(form.id, {
        is_completed: completed,
        answers: formattedAnswers,
      });
      setIsFinished(true);
    } catch {
      setValidationError('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setValidationError(null);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  // Global keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (e.key === 'ArrowDown' && !isInput) { e.preventDefault(); handleNext(); }
      if (e.key === 'ArrowUp'   && !isInput) { e.preventDefault(); handlePrev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNext, handlePrev]);

  // ─── Render states ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  if (isUnpublished) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white text-center px-6">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-5">
          <Lock className="w-7 h-7 text-gray-400" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Form not available</h1>
        <p className="text-gray-500 text-base mb-6 max-w-sm">
          This form has not been published yet. Contact the form creator to get access.
        </p>
        <a
          href="/"
          className="bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-black transition-colors"
        >
          Create your own typeform
        </a>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <p className="text-gray-500 text-lg">{error ?? 'Something went wrong.'}</p>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div
        style={{ background: theme.bg_color, fontFamily: theme.font }}
        className="h-screen w-screen flex flex-col items-center justify-center text-center px-4"
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-md mx-auto"
        >
          <h1
            style={{ color: theme.text_color }}
            className="text-[32px] sm:text-4xl font-normal mb-4 leading-tight"
          >
            Thanks for completing this form
          </h1>
          <p
            style={{ color: `${theme.text_color}99` }}
            className="text-xl sm:text-2xl font-light mb-8 leading-relaxed"
          >
            Now create your own — it&apos;s free, easy, and beautiful.
          </p>
          <button
            onClick={() => (window.location.href = '/')}
            style={{ background: theme.accent_color, color: '#fff' }}
            className="px-8 py-3.5 rounded-md font-bold text-lg hover:opacity-90 transition-opacity"
          >
            Create a typeform
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = form.questions[currentIndex];
  if (!currentQuestion) return null;

  const progressPercentage =
    form.questions.length > 0 ? (currentIndex / form.questions.length) * 100 : 0;

  const variants = {
    enter: (dir: number) => ({ y: dir > 0 ? '100vh' : '-100vh', opacity: 0 }),
    center: { zIndex: 1, y: 0, opacity: 1 },
    exit: (dir: number) => ({ zIndex: 0, y: dir < 0 ? '100vh' : '-100vh', opacity: 0 }),
  };

  return (
    <div
      style={{ background: theme.bg_color, fontFamily: theme.font }}
      className="h-screen w-screen flex flex-col overflow-hidden relative"
    >
      {/* Progress bar */}
      <div className="absolute top-0 left-0 w-full h-[3px] z-50" style={{ background: `${theme.accent_color}22` }}>
        <div
          style={{ width: `${progressPercentage}%`, background: theme.accent_color }}
          className="h-full transition-all duration-500 ease-out"
        />
      </div>

      {/* Question counter */}
      <div
        style={{ color: `${theme.text_color}60` }}
        className="absolute top-4 right-6 z-50 text-xs font-medium tabular-nums"
      >
        {currentIndex + 1} / {form.questions.length}
      </div>

      {/* Main question area */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ y: { type: 'spring', stiffness: 250, damping: 30 }, opacity: { duration: 0.3 } }}
            className="absolute inset-0 flex flex-col items-center justify-center w-full h-full"
          >
            <motion.div
              key={shakeTrigger}
              animate={shakeTrigger > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full flex flex-col items-center"
            >
              <FormQuestion
                question={currentQuestion}
                value={answers[currentQuestion.id as number] || ''}
                onChange={handleAnswerChange}
                onConfirm={handleNext}
                theme={theme}
              />

              {/* Inline validation error */}
              <AnimatePresence>
                {validationError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="mt-4 flex items-center gap-2 text-red-500 text-sm font-medium max-w-[720px] px-6 sm:px-8 w-full"
                  >
                    <span className="w-4 h-4 rounded-full border-2 border-red-400 flex items-center justify-center shrink-0 text-[10px] font-black">
                      !
                    </span>
                    {validationError}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Branding */}
      <div className="absolute bottom-6 left-6 z-50">
        <a
          href="/"
          style={{ color: `${theme.text_color}80`, background: `${theme.text_color}10` }}
          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded transition-opacity hover:opacity-80"
        >
          Powered by Typeform
        </a>
      </div>

      {/* Navigation controls */}
      <div
        className="absolute bottom-6 right-6 z-50 flex items-center shadow-md rounded-md overflow-hidden border"
        style={{ borderColor: `${theme.accent_color}44` }}
      >
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          style={{ background: currentIndex === 0 ? undefined : theme.accent_color }}
          className="p-3 text-white transition-colors disabled:bg-gray-100 disabled:text-gray-300"
          aria-label="Previous question"
        >
          <ChevronUp className="w-6 h-6 stroke-[2.5]" />
        </button>
        <button
          onClick={handleNext}
          disabled={isSubmitting}
          style={{ background: theme.accent_color, borderColor: `${theme.accent_color}44` }}
          className="p-3 text-white disabled:opacity-60 transition-opacity border-l"
          aria-label="Next question"
        >
          {isSubmitting ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <ChevronDown className="w-6 h-6 stroke-[2.5]" />
          )}
        </button>
      </div>
    </div>
  );
}
