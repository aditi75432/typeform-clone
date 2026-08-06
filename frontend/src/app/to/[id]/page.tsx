// frontend/src/app/to/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Form } from '@/types';
import { FormQuestion } from '@/components/FormQuestion';
import { Loader2, ChevronUp, ChevronDown } from 'lucide-react';

export default function RespondentFlow() {
  const params = useParams();
  const formId = Number(params.id);

  const [form, setForm] = useState<Form | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [direction, setDirection] = useState(1); // 1 for next, -1 for prev

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await api.getForm(formId);
        data.questions.sort((a: any, b: any) => a.order - b.order);
        setForm(data);
      } catch (err: any) {
        setError("This form does not exist or has been removed.");
      } finally {
        setIsLoading(false);
      }
    };
    
    if (formId) fetchForm();
  }, [formId]);

  const handleAnswerChange = (val: string) => {
    if (!form || !form.questions[currentIndex]) return;
    const currentQuestion = form.questions[currentIndex];
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id as number]: val
    }));
  };

  const handleNext = async () => {
    if (!form || !form.questions[currentIndex]) return;
    const currentQuestion = form.questions[currentIndex];
    const currentAnswer = answers[currentQuestion.id as number];

    if (currentQuestion.is_required && (!currentAnswer || currentAnswer.trim() === '')) {
      return; // Do nothing if required and empty. Input should remain focused.
    }

    setDirection(1);

    if (currentIndex < form.questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsSubmitting(true);
      try {
        const formattedAnswers = Object.keys(answers).map(qId => ({
          question_id: Number(qId),
          value: answers[Number(qId)]
        }));

        await api.submitResponse(form.id, {
          is_completed: true,
          answers: formattedAnswers
        });
        
        setIsFinished(true);
      } catch (err) {
        alert("Failed to submit response.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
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
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-md mx-auto"
        >
          <h1 className="text-[32px] sm:text-4xl font-normal text-gray-900 mb-4 leading-tight">Thanks for completing this form</h1>
          <p className="text-xl sm:text-2xl font-light text-gray-500 mb-8 leading-relaxed">Now create your own — it's free, easy, and beautiful.</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-[#191919] text-white px-8 py-3.5 rounded-md font-bold text-lg hover:bg-black transition-colors"
          >
            Create a typeform
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = form.questions[currentIndex];
  
  // Safety check - if no current question, show loading
  if (!currentQuestion) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  const progressPercentage = form.questions.length > 0 
    ? ((currentIndex) / form.questions.length) * 100 
    : 0;

  // Typeform specific animation variants
  const variants = {
    enter: (direction: number) => ({
      y: direction > 0 ? '100vh' : '-100vh',
      opacity: 0
    }),
    center: {
      zIndex: 1,
      y: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      y: direction < 0 ? '100vh' : '-100vh',
      opacity: 0
    })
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

      {/* Main Container */}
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
              y: { type: "spring", stiffness: 250, damping: 30 },
              opacity: { duration: 0.3 }
            }}
            className="absolute inset-0 flex items-center justify-center w-full h-full"
          >
            <FormQuestion
              question={currentQuestion}
              value={answers[currentQuestion.id as number] || ''}
              onChange={handleAnswerChange}
              onConfirm={handleNext}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Typeform Branding */}
      <div className="absolute bottom-6 left-6 z-50">
        <a href="/" className="inline-flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded transition-colors">
           Powered by Typeform
        </a>
      </div>

      {/* Bottom Right Navigation Controls */}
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
          className="p-3 text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          aria-label="Next question"
        >
           <ChevronDown className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
