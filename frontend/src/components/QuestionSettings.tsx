// frontend/src/components/QuestionSettings.tsx
import React from 'react';
import { Question } from '@/types';
import { Plus, X } from 'lucide-react';

interface Props {
  question: Question;
  onChange: (updates: Partial<Question>) => void;
}

export function QuestionSettings({ question, onChange }: Props) {
  
  // Helper to safely update a specific property within the JSON properties object
  const updateProperty = (key: string, value: any) => {
    onChange({
      properties: {
        ...question.properties,
        [key]: value,
      }
    });
  };

  // Helper specific to updating multiple choice options
  const updateChoice = (index: number, value: string) => {
    const newChoices = [...(question.properties.choices || [])];
    newChoices[index] = value;
    updateProperty('choices', newChoices);
  };

  const addChoice = () => {
    const newChoices = [...(question.properties.choices || []), `Option ${(question.properties.choices?.length || 0) + 1}`];
    updateProperty('choices', newChoices);
  };

  const removeChoice = (index: number) => {
    const newChoices = [...(question.properties.choices || [])];
    newChoices.splice(index, 1);
    updateProperty('choices', newChoices);
  };

  return (
    <div className="space-y-8">
      {/* Common Settings for all question types */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">General Settings</h3>
        
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium text-gray-700">Required</span>
          <div className="relative">
            <input 
              type="checkbox" 
              className="sr-only" 
              checked={question.is_required}
              onChange={(e) => onChange({ is_required: e.target.checked })}
            />
            <div className={`block w-10 h-6 rounded-full transition-colors ${question.is_required ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${question.is_required ? 'transform translate-x-4' : ''}`}></div>
          </div>
        </label>
      </div>

      {/* Type-Specific Settings */}
      {(question.type === 'multiple_choice' || question.type === 'dropdown') && (
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
            {question.type === 'dropdown' ? 'Dropdown options' : 'Choices'}
          </h3>
          
          <div className="space-y-2">
            {(question.properties.choices || []).map((choice: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={choice}
                  onChange={(e) => updateChoice(idx, e.target.value)}
                  className="flex-1 text-sm border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => removeChoice(idx)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  disabled={(question.properties.choices || []).length <= 1} // Prevent deleting the last choice
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          
          <button
            onClick={addChoice}
            className="mt-3 flex items-center gap-1 text-sm text-blue-600 font-medium hover:text-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add choice
          </button>
        </div>
      )}
    </div>
  );
}
