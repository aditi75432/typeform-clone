// frontend/src/app/to/[id]/page.tsx
'use client';

import { useEffect, useCallback, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Form } from '@/types';
import { FormQuestion } from '@/components/FormQuestion';
import { Loader2, ChevronUp, ChevronDown, Lock } from 'lucide-react';

// Per-question client-side validation
function validateAnswer(question: any, value: string): string | null {
  const v = value.trim();

  if (question.is_required && !v) {
    return 'This question requires an answer.';
  }
  if (!v) return null; // Optional, nothing entered — fine

  if (question.type === 'email') {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(v)) return 'Please enter a valid email address.';
  }

  if (question.type === 'number') {
    if (isNaN(Number(v))) return 'Please enter a valid number.';
  }

  return null;
}

export default function RespondentFlow() {
  const params = useParams();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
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

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await api.getForm(formId);
        data.questions.sort((a: any, b: any) => a.order - b.order);
        if (!data.is_published) {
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
  }, [formId]);

  const handleAnswerChange = (val: string) => {
    if (!form || !form.questions[currentIndex]) return;
    const currentQuestion = form.questions[currentIndex];
    setAnswers((prev) => ({ ...prev, [currentQuestion.id as number]: val }));
    // Clear error on change
    if (validationError) setValidationError(null);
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

    if (currentIndex < form.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsSubmitting(true);
      try {
        const formattedAnswers = Object.keys(answers).map((qId) => ({
          question_id: Number(qId),
          value: answers[Number(qId)],
        }));
        await api.submitResponse(form.id, {
          is_completed: true,
          answers: formattedAnswers,
        });
        setIsFinished(true);
      } catch {
        setValidationError('Failed to submit. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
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
      // Don't intercept inside inputs/textareas (except Enter for advance)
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
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white text-center px-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-md mx-auto"
        >
          <h1 className="text-[32px] sm:text-4xl font-normal text-gray-900 mb-4 leading-tight">
            Thanks for completing this form
          </h1>
          <p className="text-xl sm:text-2xl font-light text-gray-500 mb-8 leading-relaxed">
            Now create your own — it&apos;s free, easy, and beautiful.
          </p>
          <button
            onClick={() => (window.location.href = '/')}
            className="bg-[#191919] text-white px-8 py-3.5 rounded-md font-bold text-lg hover:bg-black transition-colors"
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
    <div className="h-screen w-screen bg-white flex flex-col overflow-hidden relative font-sans">
      {/* Top Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gray-200 z-50">
        <div
          className="h-full bg-blue-600 transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Question count indicator */}
      <div className="absolute top-4 right-6 z-50 text-xs text-gray-400 font-medium tabular-nums">
        {currentIndex + 1} / {form.questions.length}
      </div>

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
              <FormQuestion
                question={currentQuestion}
                value={answers[currentQuestion.id as number] || ''}
                onChange={handleAnswerChange}
                onConfirm={handleNext}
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
          className="inline-flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded transition-colors"
        >
          Powered by Typeform
        </a>
      </div>

      {/* Navigation controls */}
      <div className="absolute bottom-6 right-6 z-50 flex items-center shadow-md rounded-md overflow-hidden border border-gray-200 bg-white">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-3 text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-100 disabled:text-gray-300 transition-colors border-r border-gray-200/20 disabled:border-gray-200"
          aria-label="Previous question"
        >
          <ChevronUp className="w-6 h-6 stroke-[2.5]" />
        </button>
        <button
          onClick={handleNext}
          disabled={isSubmitting}
          className="p-3 text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition-colors"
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
