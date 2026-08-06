// frontend/src/components/QuestionEditor.tsx
import React from 'react';
import { Question } from '@/types';

interface Props {
  question: Question;
  onChange: (updates: Partial<Question>) => void;
}

export function QuestionEditor({ question, onChange }: Props) {
  // A helper function to render a visual preview of the input field based on the question type.
  // This does not collect data; it just shows the creator what the respondent will see.
  const renderInputPreview = () => {
    switch (question.type) {
      case 'short_text':
      case 'email':
      case 'number':
        return (
          <div className="w-full border-b-2 border-gray-300 pb-2 mt-8 opacity-50">
            <span className="text-gray-400 text-lg">Type your answer here...</span>
          </div>
        );
      case 'long_text':
        return (
          <div className="w-full border-b-2 border-gray-300 pb-8 mt-8 opacity-50">
            <span className="text-gray-400 text-lg">Type your answer here...</span>
          </div>
        );
      case 'yes_no':
        return (
          <div className="flex gap-4 mt-8">
            <div className="px-8 py-3 bg-gray-100 rounded-md text-gray-500 font-medium">Y - Yes</div>
            <div className="px-8 py-3 bg-gray-100 rounded-md text-gray-500 font-medium">N - No</div>
          </div>
        );
      case 'multiple_choice':
        const choices = question.properties.choices || ['Option 1'];
        return (
          <div className="mt-8 flex flex-col gap-3">
            {choices.map((choice: string, idx: number) => (
              <div key={idx} className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-200 rounded-md">
                <div className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center text-xs bg-white text-gray-500">
                  {String.fromCharCode(65 + idx)} {/* Renders A, B, C, D... */}
                </div>
                <span className="text-gray-700">{choice || 'Empty option'}</span>
              </div>
            ))}
          </div>
        );
      case 'rating':
        return (
          <div className="flex gap-2 mt-8">
            {[1, 2, 3, 4, 5].map((num) => (
              <div key={num} className="w-12 h-12 bg-gray-100 flex items-center justify-center text-gray-400 text-xl rounded">
                ★
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-3xl bg-white rounded-xl shadow-sm border border-gray-200 p-12 min-h-[500px] flex flex-col">
      <div className="flex items-center gap-2 mb-4 text-blue-600 font-medium text-sm">
        <span>{question.order + 1}</span>
        <span>→</span>
      </div>
      
      {/* Question Title Input */}
      <input
        type="text"
        placeholder="Your question here"
        value={question.title}
        onChange={(e) => onChange({ title: e.target.value })}
        className="text-3xl font-light text-gray-900 w-full outline-none placeholder-gray-300 mb-2 bg-transparent"
      />

      {/* Description Input */}
      <input
        type="text"
        placeholder="Description (optional)"
        value={question.description || ''}
        onChange={(e) => onChange({ description: e.target.value })}
        className="text-lg text-gray-500 w-full outline-none placeholder-gray-300 bg-transparent"
      />

      {/* Input Preview Component */}
      <div className="flex-1 mt-4">
        {renderInputPreview()}
      </div>
    </div>
  );
}