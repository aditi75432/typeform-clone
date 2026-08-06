// frontend/src/components/QuestionSettings.tsx
'use client';

import React from 'react';
import { Question, LogicJump } from '@/types';
import { Plus, X, GitBranch } from 'lucide-react';

interface Props {
  question: Question;
  allQuestions: Question[];  // needed to build jump target list
  onChange: (updates: Partial<Question>) => void;
}

export function QuestionSettings({ question, allQuestions, onChange }: Props) {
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

  // Logic jump helpers
  const logicJumps: LogicJump[] = question.logic_jumps ?? [];

  const addJump = () => {
    onChange({
      logic_jumps: [...logicJumps, { value: '', targetQuestionId: null }],
    });
  };

  const updateJump = (index: number, updates: Partial<LogicJump>) => {
    const newJumps = logicJumps.map((j, i) => (i === index ? { ...j, ...updates } : j));
    onChange({ logic_jumps: newJumps });
  };

  const removeJump = (index: number) => {
    onChange({ logic_jumps: logicJumps.filter((_, i) => i !== index) });
  };

  const choiceOptions: string[] =
    question.type === 'yes_no'
      ? ['Yes', 'No']
      : question.properties.choices ?? [];

  const supportsJumps = ['multiple_choice', 'dropdown', 'yes_no'].includes(question.type);

  // Questions that can be jump targets: any question after this one, plus "Submit form"
  const jumpTargets = allQuestions.filter(
    (q) => q.id !== question.id && (q.order ?? 0) > (question.order ?? 0)
  );

  return (
    <div className="space-y-8">
      {/* Required toggle */}
      <div>
        <h3 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-4">
          General
        </h3>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium text-[var(--text)]">Required</span>
          <button
            type="button"
            role="switch"
            aria-checked={question.is_required}
            onClick={() => onChange({ is_required: !question.is_required })}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ${
              question.is_required ? 'bg-blue-600' : 'bg-[var(--border)]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                question.is_required ? 'translate-x-[18px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </label>
      </div>

      {/* Choices for multiple_choice / dropdown */}
      {(question.type === 'multiple_choice' || question.type === 'dropdown') && (
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-4">
            {question.type === 'dropdown' ? 'Dropdown options' : 'Choices'}
          </h3>
          <div className="space-y-2">
            {(question.properties.choices || []).map((choice: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={choice}
                  onChange={(e) => updateChoice(idx, e.target.value)}
                  className="flex-1 text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)] focus:border-blue-500 transition-colors"
                />
                <button
                  onClick={() => removeChoice(idx)}
                  disabled={(question.properties.choices || []).length <= 1}
                  className="p-1 text-[var(--text-subtle)] hover:text-red-500 disabled:opacity-30 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addChoice}
            className="mt-3 flex items-center gap-1.5 text-sm text-blue-600 font-medium hover:text-blue-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add choice
          </button>
        </div>
      )}

      {/* Rating scale */}
      {question.type === 'rating' && (
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-4">
            Rating scale
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--text-muted)]">Stars:</span>
            {[3, 5, 7, 10].map((n) => (
              <button
                key={n}
                onClick={() => updateProperty('scale', n)}
                className={`px-3 py-1 text-sm rounded-md border transition-colors ${
                  (question.properties.scale ?? 5) === n
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-[var(--border)] text-[var(--text-muted)] hover:border-blue-400'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* File upload settings */}
      {question.type === 'file_upload' && (
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-4">
            File upload
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Max size (MB)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={question.properties.max_size_mb ?? 10}
                onChange={(e) => updateProperty('max_size_mb', Number(e.target.value))}
                className="w-full text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)] focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">
                Allowed types (MIME)
              </label>
              <input
                type="text"
                value={question.properties.allowed_types ?? 'image/*,application/pdf'}
                onChange={(e) => updateProperty('allowed_types', e.target.value)}
                placeholder="image/*,application/pdf"
                className="w-full text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)] focus:border-blue-500"
              />
              <p className="text-[10px] text-[var(--text-subtle)] mt-1">
                Comma-separated MIME types or extensions
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Logic Jumps */}
      {supportsJumps && (
        <div className="pt-6 border-t border-[var(--border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-[var(--text-subtle)] uppercase tracking-wider flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-purple-500" />
              Logic jumps
            </h3>
          </div>

          {logicJumps.length === 0 ? (
            <p className="text-xs text-[var(--text-subtle)] mb-3 leading-relaxed">
              Route respondents to a different question based on their answer.
            </p>
          ) : (
            <div className="space-y-3 mb-3">
              {logicJumps.map((jump, idx) => (
                <div
                  key={idx}
                  className="bg-[var(--bg-muted)] rounded-lg p-3 space-y-2 border border-[var(--border-muted)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-purple-500 uppercase tracking-wide">
                      Rule {idx + 1}
                    </span>
                    <button
                      onClick={() => removeJump(idx)}
                      className="text-[var(--text-subtle)] hover:text-red-500 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] text-[var(--text-muted)] mb-1 block">
                      If answer is
                    </label>
                    {choiceOptions.length > 0 ? (
                      <select
                        value={jump.value}
                        onChange={(e) => updateJump(idx, { value: e.target.value })}
                        className="w-full text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)]"
                      >
                        <option value="">-- select answer --</option>
                        {choiceOptions.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={jump.value}
                        onChange={(e) => updateJump(idx, { value: e.target.value })}
                        placeholder="exact answer text"
                        className="w-full text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)]"
                      />
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] text-[var(--text-muted)] mb-1 block">
                      Then jump to
                    </label>
                    <select
                      value={jump.targetQuestionId ?? ''}
                      onChange={(e) =>
                        updateJump(idx, {
                          targetQuestionId: e.target.value === 'submit' ? -1 : e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      className="w-full text-sm border border-[var(--border)] rounded-md px-2.5 py-1.5 bg-[var(--bg)] text-[var(--text)]"
                    >
                      <option value="">-- next question --</option>
                      {jumpTargets.map((q) => (
                        <option key={q.id} value={q.id}>
                          Q{(q.order ?? 0) + 1}: {q.title || 'Untitled'}
                        </option>
                      ))}
                      <option value="submit">Submit form immediately</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={addJump}
            className="flex items-center gap-1.5 text-sm text-purple-600 font-medium hover:text-purple-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add logic jump
          </button>
        </div>
      )}
    </div>
  );
}
