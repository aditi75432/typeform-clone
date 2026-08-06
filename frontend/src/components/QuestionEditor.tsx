// frontend/src/components/QuestionEditor.tsx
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
          <div className="w-full max-w-md pb-3 mt-8" style={{ borderBottom: '2px solid var(--border)' }}>
            <span className="text-2xl font-light" style={{ color: 'var(--border)' }}>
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
          <div className="w-full max-w-md pb-10 mt-8" style={{ borderBottom: '2px solid var(--border)' }}>
            <span className="text-xl font-light" style={{ color: 'var(--border)' }}>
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
                className="flex items-center gap-3 px-3 py-2.5 rounded-md border text-blue-900"
                style={{ borderColor: 'rgba(37,99,235,0.3)', backgroundColor: 'rgba(37,99,235,0.05)' }}
              >
                <span className="flex items-center justify-center w-6 h-6 rounded border text-xs font-bold bg-white" style={{ borderColor: 'rgba(37,99,235,0.2)', color: '#1e3a5f' }}>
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
                className="flex items-center gap-3 px-3 py-2.5 rounded-md border"
                style={{ borderColor: 'rgba(37,99,235,0.3)', backgroundColor: 'rgba(37,99,235,0.05)', color: '#1e3a5f' }}
              >
                <span className="flex items-center justify-center w-6 h-6 rounded border bg-white text-xs font-bold" style={{ borderColor: 'rgba(37,99,235,0.2)', color: '#1e3a5f' }}>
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
            <div className="flex items-center justify-between w-full pb-3" style={{ borderBottom: '2px solid var(--border)' }}>
              <span className="text-2xl font-light" style={{ color: 'var(--border)' }}>
                {options[0] || 'Select an option'}
              </span>
              <ChevronDown className="w-6 h-6" style={{ color: 'var(--border)' }} />
            </div>
          </div>
        );
      }
      case 'rating':
        return (
          <div className="flex gap-3 mt-8">
            {[1, 2, 3, 4, 5].map((num) => (
              <svg
                key={num}
                className="w-11 h-11"
                style={{ color: 'rgba(37,99,235,0.2)' }}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
        );
      case 'file_upload':
        return (
          <div className="mt-8 max-w-md">
            <div className="border-2 border-dashed rounded-2xl p-8 text-center opacity-60" style={{ borderColor: 'var(--border)' }}>
              <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--muted)' }} />
              <p className="text-lg font-light" style={{ color: 'var(--muted)' }}>
                Drop a file here, or{' '}
                <span className="text-blue-600 font-medium">browse</span>
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                Any file up to 10 MB
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const showOkPreview = ['short_text', 'long_text', 'email', 'number', 'dropdown'].includes(question.type);

  return (
    <div
      className="w-full max-w-3xl rounded-2xl shadow-[0_2px_24px_rgba(0,0,0,0.08)] border px-12 py-14 min-h-[480px] flex flex-col"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-1.5 mb-5 text-blue-600 font-bold text-sm">
        <span>{question.order + 1}</span>
        <span className="font-normal">&rarr;</span>
      </div>

      {/* Question Title Input */}
      <input
        type="text"
        placeholder="Your question here."
        value={question.title}
        onChange={(e) => onChange({ title: e.target.value })}
        className="text-3xl md:text-[34px] font-light w-full outline-none mb-3 bg-transparent leading-tight"
        style={{ color: 'var(--fg)' }}
      />

      {/* Description Input */}
      <input
        type="text"
        placeholder="Description (optional)"
        value={question.description || ''}
        onChange={(e) => onChange({ description: e.target.value })}
        className="text-lg font-light w-full outline-none bg-transparent"
        style={{ color: 'var(--muted)' }}
      />

      {/* Input Preview */}
      <div className="flex-1">{renderInputPreview()}</div>

      {showOkPreview && (
        <div className="mt-8 flex items-center gap-4">
          <div className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-md font-bold text-base opacity-90">
            OK <Check className="w-5 h-5 stroke-[3]" />
          </div>
          <span className="text-sm" style={{ color: 'var(--muted)' }}>
            press <span className="font-bold" style={{ color: 'var(--fg)' }}>Enter &crarr;</span>
          </span>
        </div>
      )}
    </div>
  );
}
