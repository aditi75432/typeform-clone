// frontend/src/components/QuestionSettings.tsx
import React from 'react';
import { Question } from '@/types';
import { Plus, X } from 'lucide-react';

interface Props {
  question: Question;
  onChange: (updates: Partial<Question>) => void;
}

export function QuestionSettings({ question, onChange }: Props) {
  const updateProperty = (key: string, value: any) => {
    onChange({ properties: { ...question.properties, [key]: value } });
  };

  const updateChoice = (index: number, value: string) => {
    const newChoices = [...(question.properties.choices || [])];
    newChoices[index] = value;
    updateProperty('choices', newChoices);
  };

  const addChoice = () => {
    const newChoices = [
      ...(question.properties.choices || []),
      `Option ${(question.properties.choices?.length || 0) + 1}`,
    ];
    updateProperty('choices', newChoices);
  };

  const removeChoice = (index: number) => {
    const newChoices = [...(question.properties.choices || [])];
    newChoices.splice(index, 1);
    updateProperty('choices', newChoices);
  };

  return (
    <div className="space-y-8">
      {/* Required toggle */}
      <div>
        <h3
          className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: 'var(--muted)' }}
        >
          General Settings
        </h3>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
            Required
          </span>
          <div className="relative" onClick={() => onChange({ is_required: !question.is_required })}>
            <div
              className="block w-10 h-6 rounded-full transition-colors"
              style={{ backgroundColor: question.is_required ? '#2563eb' : 'var(--border)' }}
            />
            <div
              className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform shadow-sm"
              style={{ transform: question.is_required ? 'translateX(16px)' : 'translateX(0)' }}
            />
          </div>
        </label>
      </div>

      {/* Rating scale */}
      {question.type === 'rating' && (
        <div className="pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--muted)' }}
          >
            Scale
          </h3>
          <select
            value={question.properties.scale || 5}
            onChange={(e) => updateProperty('scale', Number(e.target.value))}
            className="w-full text-sm px-3 py-2 rounded-lg border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--fg)',
            }}
          >
            {[3, 4, 5, 7, 10].map((n) => (
              <option key={n} value={n}>
                1 – {n}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Choices for multiple_choice / dropdown */}
      {(question.type === 'multiple_choice' || question.type === 'dropdown') && (
        <div className="pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-4"
            style={{ color: 'var(--muted)' }}
          >
            {question.type === 'dropdown' ? 'Dropdown options' : 'Choices'}
          </h3>

          <div className="space-y-2">
            {(question.properties.choices || []).map((choice: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={choice}
                  onChange={(e) => updateChoice(idx, e.target.value)}
                  className="flex-1 text-sm rounded px-2 py-1.5 border"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--fg)',
                  }}
                />
                <button
                  onClick={() => removeChoice(idx)}
                  className="p-1 hover:text-red-500 transition-colors"
                  style={{ color: 'var(--muted)' }}
                  disabled={(question.properties.choices || []).length <= 1}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addChoice}
            className="mt-3 flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add choice
          </button>
        </div>
      )}

      {/* File upload settings */}
      {question.type === 'file_upload' && (
        <div className="pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--muted)' }}
          >
            File upload
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
            Respondents can upload any file up to 10 MB. The filename is stored as the answer value.
          </p>
        </div>
      )}
    </div>
  );
}
