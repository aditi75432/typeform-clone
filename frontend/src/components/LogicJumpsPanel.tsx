'use client';

import React from 'react';
import { Question, LogicJump } from '@/types';
import { Plus, Trash2, GitBranch } from 'lucide-react';

interface Props {
  question: Question;
  allQuestions: Question[];
  onChange: (jumps: LogicJump[]) => void;
}

const CONDITION_LABELS: Record<LogicJump['condition'], string> = {
  equals: 'equals',
  not_equals: 'does not equal',
  contains: 'contains',
  answered: 'is answered',
  not_answered: 'is not answered',
};

const CONDITIONS_FOR_TYPE: Record<string, LogicJump['condition'][]> = {
  short_text: ['equals', 'not_equals', 'contains', 'answered', 'not_answered'],
  long_text: ['answered', 'not_answered', 'contains'],
  email: ['equals', 'not_equals', 'answered', 'not_answered'],
  number: ['equals', 'not_equals', 'answered', 'not_answered'],
  multiple_choice: ['equals', 'not_equals', 'answered', 'not_answered'],
  dropdown: ['equals', 'not_equals', 'answered', 'not_answered'],
  yes_no: ['equals', 'not_equals', 'answered', 'not_answered'],
  rating: ['equals', 'not_equals', 'answered', 'not_answered'],
  file_upload: ['answered', 'not_answered'],
};

const VALUE_CONDITIONS: LogicJump['condition'][] = ['equals', 'not_equals', 'contains'];

function getDefaultCondition(type: string): LogicJump['condition'] {
  return (CONDITIONS_FOR_TYPE[type] ?? ['answered'])[0];
}

const selectStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg)',
  borderColor: 'var(--border)',
  color: 'var(--fg)',
};

export function LogicJumpsPanel({ question, allQuestions, onChange }: Props) {
  const jumps: LogicJump[] = question.logic_jumps || [];
  const availableConditions = CONDITIONS_FOR_TYPE[question.type] ?? ['answered', 'not_answered'];

  const addJump = () => {
    onChange([
      ...jumps,
      { condition: getDefaultCondition(question.type), value: '', target_question_id: null },
    ]);
  };

  const updateJump = (index: number, updates: Partial<LogicJump>) => {
    onChange(jumps.map((j, i) => (i === index ? { ...j, ...updates } : j)));
  };

  const removeJump = (index: number) => {
    onChange(jumps.filter((_, i) => i !== index));
  };

  const currentOrder = question.order;
  const forwardQuestions = allQuestions.filter((q) => q.order > currentOrder);

  const hasChoices = ['multiple_choice', 'dropdown', 'yes_no'].includes(question.type);
  const choices: string[] =
    question.type === 'yes_no'
      ? ['Yes', 'No']
      : (question.properties?.choices as string[]) || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GitBranch className="w-4 h-4 text-blue-600" />
        <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
          Logic jumps
        </p>
      </div>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
        Redirect respondents to a specific question based on their answer.
      </p>

      {jumps.length === 0 && (
        <p className="text-xs italic" style={{ color: 'var(--border)' }}>
          No logic rules yet.
        </p>
      )}

      <div className="space-y-3">
        {jumps.map((jump, idx) => (
          <div
            key={idx}
            className="rounded-xl p-3 space-y-2 border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {/* IF condition */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase w-5 shrink-0" style={{ color: 'var(--muted)' }}>
                IF
              </span>
              <select
                value={jump.condition}
                onChange={(e) =>
                  updateJump(idx, { condition: e.target.value as LogicJump['condition'], value: '' })
                }
                className="flex-1 text-xs border rounded-lg px-2 py-1.5"
                style={selectStyle}
              >
                {availableConditions.map((c) => (
                  <option key={c} value={c}>
                    {CONDITION_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* Value input */}
            {VALUE_CONDITIONS.includes(jump.condition) && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase w-5 shrink-0" />
                {hasChoices && choices.length > 0 ? (
                  <select
                    value={jump.value}
                    onChange={(e) => updateJump(idx, { value: e.target.value })}
                    className="flex-1 text-xs border rounded-lg px-2 py-1.5"
                    style={selectStyle}
                  >
                    <option value="">Select a value...</option>
                    {choices.map((c) => (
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
                    placeholder="Enter value..."
                    className="flex-1 text-xs border rounded-lg px-2 py-1.5"
                    style={selectStyle}
                  />
                )}
              </div>
            )}

            {/* THEN target */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase w-5 shrink-0" style={{ color: 'var(--muted)' }}>
                GO
              </span>
              <select
                value={jump.target_question_id === null ? '__end__' : String(jump.target_question_id)}
                onChange={(e) =>
                  updateJump(idx, {
                    target_question_id:
                      e.target.value === '__end__' ? null : Number(e.target.value),
                  })
                }
                className="flex-1 text-xs border rounded-lg px-2 py-1.5"
                style={selectStyle}
              >
                <option value="__end__">End of form</option>
                {forwardQuestions.map((q) => (
                  <option key={q.id} value={q.id}>
                    Q{q.order + 1}: {q.title || 'Untitled'}
                  </option>
                ))}
              </select>
              <button
                onClick={() => removeJump(idx)}
                className="p-1 hover:text-red-500 transition-colors shrink-0"
                style={{ color: 'var(--muted)' }}
                title="Remove rule"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addJump}
        className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-blue-600 border border-dashed border-blue-400 rounded-xl hover:bg-blue-50 transition-colors"
        style={{ borderColor: 'rgba(37,99,235,0.4)' }}
      >
        <Plus className="w-3.5 h-3.5" />
        Add logic rule
      </button>
    </div>
  );
}
