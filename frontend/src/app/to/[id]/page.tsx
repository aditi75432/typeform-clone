'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Form, LogicJump } from '@/types';
import { FormQuestion } from '@/components/FormQuestion';
import { Loader2, ChevronUp, ChevronDown, Lock } from 'lucide-react';

// Per-question client-side validation
function validateAnswer(question: any, value: string): string | null {
  const v = value.trim();

  if (question.is_required && !v) {
    return 'This question requires an answer.';
  }
  if (!v) return null;

  if (question.type === 'email') {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(v)) return 'Please enter a valid email address.';
  }

  if (question.type === 'number') {
    if (isNaN(Number(v))) return 'Please enter a valid number.';
  }

  return null;
}

/**
 * Evaluate logic jump rules for a question.
 * Returns the target question ID (or null = end form), or 'next' if no rule matches.
 */
function evaluateLogicJumps(
  jumps: LogicJump[] | undefined,
  answer: string
): number | null | 'next' {
  if (!jumps || jumps.length === 0) return 'next';

  for (const jump of jumps) {
    const v = answer.trim();
    let match = false;

    switch (jump.condition) {
      case 'equals':
        match = v.toLowerCase() === jump.value.toLowerCase();
        break;
      case 'not_equals':
        match = v.toLowerCase() !== jump.value.toLowerCase();
        break;
      case 'contains':
        match = v.toLowerCase().includes(jump.value.toLowerCase());
        break;
      case 'answered':
        match = v.length > 0;
        break;
      case 'not_answered':
        match = v.length === 0;
        break;
    }

    if (match) return jump.target_question_id;
  }

  return 'next';
}

export default function RespondentFlow() {
  const params = useParams();
  const searchParams = useSearchParams();
  const formId = Number(params.id);
  const isPreview = searchParams.get('preview') === '1';

  const [form, setForm] = useState<Form | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUnpublished, setIsUnpublished] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [isFinished, setIsFinished] = useState(false);
  const [direction, setDirection] = useState(1);

  // Partial-response auto-save
  const partialSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const partialResponseIdRef = useRef<number | null>(null);
  const partialSavePromiseRef = useRef<Promise<void> | null>(null);
  const saveStatusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await api.getForm(formId);
        data.questions.sort((a: any, b: any) => a.order - b.order);
        if (!data.is_published && !isPreview) {
          setIsUnpublished(true);
          setIsLoading(false);
          return;
        }
        setForm(data);
      } catch {
        setError('This form does not exist or has been removed.');
      } finally {
        setIsLoading(false);
      }
    };
    if (formId) fetchForm();
  }, [formId, isPreview]);

  // Auto-save partial response after 1.5s of answer inactivity. A single
  // response is created on the first save and updated thereafter.
  const autoSavePartial = useCallback(
    (currentAnswers: Record<number, string>, formData: Form) => {
      if (isPreview) return;
      if (partialSaveRef.current) clearTimeout(partialSaveRef.current);
      partialSaveRef.current = setTimeout(() => {
        if (Object.keys(currentAnswers).length === 0) return;
        const formatted = Object.entries(currentAnswers).map(([qId, val]) => ({
          question_id: Number(qId),
          value: val,
        }));

        setSaveStatus('saving');
        const savePromise = (async () => {
          const payload = { is_completed: false, answers: formatted };
          const response = partialResponseIdRef.current
            ? await api.updateResponse(formData.id, partialResponseIdRef.current, payload)
            : await api.submitResponse(formData.id, payload);

          if (!partialResponseIdRef.current) {
            partialResponseIdRef.current = response.id;
          }
          setSaveStatus('saved');
          if (saveStatusTimeoutRef.current) clearTimeout(saveStatusTimeoutRef.current);
          saveStatusTimeoutRef.current = setTimeout(() => setSaveStatus('idle'), 2000);
        })();

        partialSavePromiseRef.current = savePromise;
        savePromise.catch(() => setSaveStatus('idle'));
      }, 1500);
    },
    [isPreview]
  );

  useEffect(() => {
    return () => {
      if (partialSaveRef.current) clearTimeout(partialSaveRef.current);
      if (saveStatusTimeoutRef.current) clearTimeout(saveStatusTimeoutRef.current);
    };
  }, []);

  const handleAnswerChange = (val: string) => {
    if (!form || !form.questions[currentIndex]) return;
    const currentQuestion = form.questions[currentIndex];
    const newAnswers = { ...answers, [currentQuestion.id as number]: val };
    setAnswers(newAnswers);
    if (validationError) setValidationError(null);
    autoSavePartial(newAnswers, form);
  };

  const submitForm = async (completed: boolean) => {
    if (!form || submittingRef.current) return;
    if (isPreview) {
      setIsFinished(true);
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    if (partialSaveRef.current) {
      clearTimeout(partialSaveRef.current);
      partialSaveRef.current = null;
    }

    try {
      if (partialSavePromiseRef.current) {
        await partialSavePromiseRef.current.catch(() => undefined);
      }

      const formattedAnswers = Object.entries(answers).map(([qId, val]) => ({
        question_id: Number(qId),
        value: val,
      }));
      const payload = { is_completed: completed, answers: formattedAnswers };

      if (partialResponseIdRef.current) {
        await api.updateResponse(form.id, partialResponseIdRef.current, payload);
      } else {
        const response = await api.submitResponse(form.id, payload);
        partialResponseIdRef.current = response.id;
      }
      setIsFinished(true);
    } catch {
      setValidationError('Failed to submit. Please try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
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
    setDirection(1);

    // Evaluate logic jumps
    const jumpTarget = evaluateLogicJumps(currentQuestion.logic_jumps, currentAnswer);

    if (jumpTarget === null) {
      // Logic jump says end the form immediately
      await submitForm(true);
      return;
    }

    if (jumpTarget !== 'next') {
      // Jump to a specific question by ID
      const targetIdx = form.questions.findIndex((q) => q.id === jumpTarget);
      if (targetIdx !== -1) {
        setCurrentIndex(targetIdx);
        return;
      }
    }

    // Normal sequential flow
    if (currentIndex < form.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      await submitForm(true);
    }
  }, [form, currentIndex, answers]);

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
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';

      if (e.key === 'ArrowDown' && !isInput) {
        e.preventDefault();
        handleNext();
      }
      if (e.key === 'ArrowUp' && !isInput) {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNext, handlePrev]);

  // Derive theme styles from form theme settings
  const theme = form?.theme;
  const bgColor = theme?.backgroundColor || '#ffffff';
  const qColor = theme?.questionColor || '#111827';
  const btnColor = theme?.buttonColor || '#2563eb';
  const fontFamily = theme?.fontFamily || 'Inter';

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
        <h1 className="text-2xl font-semibold text-[#262627] mb-2">Form not available</h1>
        <p className="text-gray-500 text-base mb-6 max-w-sm">
          This form has not been published yet. Contact the form creator to get access.
        </p>
        <a
          href="/"
          className="bg-[#262627] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-black transition-colors"
        >
          Create your own typeform
        </a>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <p className="text-gray-500 text-lg">{error}</p>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div
        className="h-screen w-screen flex flex-col items-center justify-center text-center px-4"
        style={{ backgroundColor: bgColor, fontFamily }}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-md mx-auto"
        >
          <h1
            className="text-[32px] sm:text-4xl font-normal mb-4 leading-tight"
            style={{ color: qColor }}
          >
            Thanks for completing this form
          </h1>
          <p className="text-xl sm:text-2xl font-light mb-8 leading-relaxed" style={{ color: qColor, opacity: 0.65 }}>
            Now create your own — it&apos;s free, easy, and beautiful.
          </p>
          <button
            onClick={() => (window.location.href = '/')}
            className="px-8 py-3.5 rounded-md font-bold text-lg text-white hover:opacity-90 transition-colors"
            style={{ backgroundColor: btnColor }}
          >
            Create a typeform
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = form.questions[currentIndex];
  if (!currentQuestion) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  const progressPercentage =
    form.questions.length > 0 ? (currentIndex / form.questions.length) * 100 : 0;

  const variants = {
    enter: (dir: number) => ({ y: dir > 0 ? '100vh' : '-100vh', opacity: 0 }),
    center: { zIndex: 1, y: 0, opacity: 1 },
    exit: (dir: number) => ({ zIndex: 0, y: dir < 0 ? '100vh' : '-100vh', opacity: 0 }),
  };

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden relative"
      style={{ backgroundColor: bgColor, fontFamily }}
    >
      {/* Top Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-[2px] z-50" style={{ backgroundColor: `${btnColor}22` }}>
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%`, backgroundColor: btnColor }}
        />
      </div>

      {/* Question count indicator */}
      <div className="absolute top-4 right-6 z-50 text-xs font-medium tabular-nums" style={{ color: qColor, opacity: 0.45 }}>
        {currentIndex + 1} / {form.questions.length}
      </div>

      {/* Partial save indicator */}
      {saveStatus !== 'idle' && (
        <div className="absolute top-4 left-6 z-50 text-xs font-medium" style={{ color: qColor, opacity: 0.45 }}>
          {saveStatus === 'saving' ? 'Saving...' : 'Progress saved'}
        </div>
      )}

      {/* Main container */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              y: { type: 'spring', stiffness: 250, damping: 30 },
              opacity: { duration: 0.3 },
            }}
            className="absolute inset-0 flex flex-col items-center justify-center w-full h-full"
          >
            {/* Shake wrapper for validation error */}
            <motion.div
              key={shakeTrigger}
              animate={
                shakeTrigger > 0
                  ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full flex flex-col items-center"
            >
              {/* Override question color and button color via CSS vars for sub-components */}
              <style>{`
                .tf-respondent-q { color: ${qColor} !important; }
                .tf-respondent-q .text-gray-900 { color: ${qColor} !important; }
                .tf-respondent-q .text-gray-500 { color: ${qColor}99 !important; }
                .tf-respondent-q .bg-blue-600 { background-color: ${btnColor} !important; }
                .tf-respondent-q .hover\\:bg-blue-700:hover { background-color: ${btnColor}dd !important; }
                .tf-respondent-q .text-blue-600 { color: ${btnColor} !important; }
                .tf-respondent-q .border-blue-600 { border-color: ${btnColor} !important; }
                .tf-respondent-q .bg-blue-600\\/10 { background-color: ${btnColor}1a !important; }
              `}</style>
              <div className="tf-respondent-q w-full flex flex-col items-center">
                <FormQuestion
                  question={currentQuestion}
                  value={answers[currentQuestion.id as number] || ''}
                  onChange={handleAnswerChange}
                  onConfirm={handleNext}
                />
              </div>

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
                    <span className="w-4 h-4 rounded-full border-2 border-red-400 flex items-center justify-center shrink-0 text-[10px] font-black">!</span>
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
          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded transition-colors"
          style={{ backgroundColor: `${qColor}11`, color: `${qColor}88` }}
        >
          Powered by Typeform
        </a>
      </div>

      {/* Navigation controls */}
      <div
        className="absolute bottom-6 right-6 z-50 flex items-center shadow-md rounded-md overflow-hidden border"
        style={{ borderColor: `${btnColor}44` }}
      >
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-3 text-white transition-colors disabled:opacity-30"
          style={{ backgroundColor: currentIndex === 0 ? `${qColor}22` : btnColor }}
          aria-label="Previous question"
        >
          <ChevronUp className="w-6 h-6 stroke-[2.5]" style={{ color: currentIndex === 0 ? qColor : '#fff' }} />
        </button>
        <button
          onClick={handleNext}
          disabled={isSubmitting}
          className="p-3 text-white transition-colors disabled:opacity-60"
          style={{ backgroundColor: btnColor }}
          aria-label="Next question"
        >
          {isSubmitting ? (
            <Loader2 className="w-6 h-6 animate-spin text-white" />
          ) : (
            <ChevronDown className="w-6 h-6 stroke-[2.5] text-white" />
          )}
        </button>
      </div>
    </div>
  );
}
