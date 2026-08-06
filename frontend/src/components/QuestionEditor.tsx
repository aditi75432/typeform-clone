// frontend/src/components/QuestionEditor.tsx
'use client';

import React from 'react';
import { Question } from '@/types';
import { Check, ChevronDown, Upload } from 'lucide-react';

interface Props {
  question: Question;
  onChange: (updates: Partial<Question>) => void;
}

export function QuestionEditor({ question, onChange }: Props) {
  const renderInputPreview = () => {
    switch (question.type) {
      case 'short_text':
      case 'email':
      case 'number':
        return (
          <div className="w-full max-w-md border-b-2 border-[var(--border)] pb-3 mt-8">
            <span className="text-[var(--text-subtle)] text-2xl font-light">
              {question.type === 'email'
                ? 'name@example.com'
                : question.type === 'number'
                ? 'Type a number...'
                : 'Type your answer here...'}
            </span>
          </div>
        );

      case 'long_text':
        return (
          <div className="w-full max-w-md border-b-2 border-[var(--border)] pb-10 mt-8">
            <span className="text-[var(--text-subtle)] text-xl font-light">
              Type your answer here...
            </span>
          </div>
        );

      case 'yes_no':
        return (
          <div className="flex flex-col gap-2.5 mt-8 max-w-xs">
            {['Yes', 'No'].map((opt, idx) => (
              <div
                key={opt}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-blue-600/30 bg-blue-600/5 text-blue-900"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded border border-blue-900/20 bg-white text-xs font-bold">
                  {idx === 0 ? 'Y' : 'N'}
                </span>
                <span className="text-base">{opt}</span>
              </div>
            ))}
          </div>
        );

      case 'multiple_choice': {
        const choices = question.properties.choices || ['Option 1'];
        return (
          <div className="mt-8 flex flex-col gap-2.5 max-w-xs">
            {choices.map((choice: string, idx: number) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-blue-600/30 bg-blue-600/5 text-blue-900"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded border border-blue-900/20 bg-white text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-base">{choice || 'Empty option'}</span>
              </div>
            ))}
          </div>
        );
      }

      case 'dropdown': {
        const options = question.properties.choices || ['Option 1'];
        return (
          <div className="mt-8 max-w-md">
            <div className="flex items-center justify-between w-full border-b-2 border-[var(--border)] pb-3">
              <span className="text-[var(--text-subtle)] text-2xl font-light">
                {options[0] || 'Select an option'}
              </span>
              <ChevronDown className="w-6 h-6 text-[var(--text-subtle)]" />
            </div>
          </div>
        );
      }

      case 'rating': {
        const scale = question.properties.scale ?? 5;
        return (
          <div className="flex gap-3 mt-8 flex-wrap">
            {Array.from({ length: scale }, (_, i) => i + 1).map((num) => (
              <svg
                key={num}
                className="w-11 h-11 text-blue-600/20"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
        );
      }

      case 'file_upload':
        return (
          <div className="mt-8 max-w-sm">
            <div className="border-2 border-dashed border-[var(--border)] rounded-xl px-8 py-10 flex flex-col items-center gap-3 text-center opacity-60">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-muted)] flex items-center justify-center">
                <Upload className="w-5 h-5 text-[var(--text-muted)]" />
              </div>
              <p className="text-sm font-medium text-[var(--text-muted)]">
                Click or drag to upload
              </p>
              <p className="text-xs text-[var(--text-subtle)]">
                Max {question.properties.max_size_mb ?? 10} MB
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const showOkPreview = ['short_text', 'long_text', 'email', 'number'].includes(question.type);

  return (
    <div className="w-full max-w-3xl bg-[var(--card)] rounded-2xl shadow-[var(--card-shadow)] border border-[var(--border)] px-12 py-14 min-h-[480px] flex flex-col">
      <div className="flex items-center gap-1.5 mb-5 text-blue-600 font-bold text-sm">
        <span>{question.order + 1}</span>
        <span className="font-normal">&rarr;</span>
      </div>

      {/* Question Title */}
      <input
        type="text"
        placeholder="Your question here."
        value={question.title}
        onChange={(e) => onChange({ title: e.target.value })}
        className="text-3xl md:text-[34px] font-light text-[var(--text)] w-full outline-none placeholder-[var(--text-subtle)] mb-3 bg-transparent leading-tight"
      />

      {/* Description */}
      <input
        type="text"
        placeholder="Description (optional)"
        value={question.description || ''}
        onChange={(e) => onChange({ description: e.target.value })}
        className="text-lg font-light text-[var(--text-muted)] w-full outline-none placeholder-[var(--text-subtle)] bg-transparent"
      />

      <div className="flex-1">{renderInputPreview()}</div>

      {showOkPreview && (
        <div className="mt-8 flex items-center gap-4">
          <div className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-md font-bold text-base opacity-90">
            OK <Check className="w-5 h-5 stroke-[3]" />
          </div>
          <span className="text-sm text-[var(--text-muted)]">
            press <span className="font-bold text-[var(--text)]">Enter &crarr;</span>
          </span>
        </div>
      )}
    </div>
  );
}
