// frontend/src/components/FormQuestion.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Question } from '@/types';
import { Check, Upload, X, File } from 'lucide-react';

interface Props {
  question: Question;
  value: string;
  onChange: (val: string) => void;
  onConfirm: () => void;
}

export function FormQuestion({ question, value, onChange, onConfirm }: Props) {
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [question.id]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Respect CJK IME composition: don't submit while composing.
    if ((e.nativeEvent as any).isComposing || (e as any).keyCode === 229) return;
    if (e.key === 'Enter') {
      if (question.type === 'long_text' && e.shiftKey) return;
      e.preventDefault();
      if (value.trim() !== '' || !question.is_required) {
        onConfirm();
      }
    }
  };

  const renderInput = () => {
    switch (question.type) {
      case 'short_text':
      case 'email':
      case 'number':
        return (
          <div className="mt-8 max-w-[100%] sm:max-w-[80%]">
            <input
              ref={inputRef as any}
              type={question.type === 'email' ? 'email' : question.type === 'number' ? 'number' : 'text'}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer here..."
              className="w-full text-3xl sm:text-4xl font-light text-blue-900 bg-transparent border-b-[2px] border-blue-200/60 pb-3 focus:outline-none focus:border-blue-600 transition-colors placeholder-blue-900/20"
            />
          </div>
        );
      case 'long_text':
        return (
          <div className="mt-8 max-w-[100%] sm:max-w-[80%]">
            <textarea
              ref={inputRef as any}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer here... (Shift+Enter for new line)"
              rows={2}
              className="w-full text-2xl sm:text-3xl font-light text-blue-900 bg-transparent border-b-[2px] border-blue-200/60 pb-3 focus:outline-none focus:border-blue-600 transition-colors placeholder-blue-900/20 resize-none overflow-hidden"
            />
          </div>
        );
      case 'multiple_choice':
        const choices = question.properties.choices || [];
        return (
          <div className="flex flex-col gap-2 mt-8 max-w-[320px]">
            {choices.map((choice: string, idx: number) => {
              const isSelected = value === choice;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    onChange(choice);
                    setTimeout(() => onConfirm(), 400); 
                  }}
                  className={`group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm ${
                    isSelected 
                      ? 'bg-blue-600/10 border-blue-600' 
                      : 'bg-blue-600/5 border-transparent hover:bg-blue-600/10 hover:border-blue-600/30'
                  }`}
                >
                  <div className={`flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-blue-900/20 text-blue-900 group-hover:border-blue-600/50'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className={`ml-3 text-lg leading-tight w-full pr-8 ${isSelected ? 'text-blue-900 font-medium' : 'text-blue-900'}`}>
                    {choice}
                  </span>
                  {isSelected && (
                    <div className="absolute right-4 text-blue-600">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      case 'yes_no':
        return (
          <div className="flex flex-col gap-2 mt-8 max-w-[320px]">
            {['Yes', 'No'].map((opt, idx) => {
              const isSelected = value === opt;
              const key = idx === 0 ? 'Y' : 'N';
              return (
                <button
                  key={opt}
                  onClick={() => {
                    onChange(opt);
                    setTimeout(() => onConfirm(), 400);
                  }}
                  className={`group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm ${
                    isSelected 
                      ? 'bg-blue-600/10 border-blue-600' 
                      : 'bg-blue-600/5 border-transparent hover:bg-blue-600/10 hover:border-blue-600/30'
                  }`}
                >
                  <div className={`flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0 transition-colors ${
                    isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-900/20 text-blue-900'
                  }`}>
                    {key}
                  </div>
                  <span className={`ml-3 text-lg leading-tight w-full pr-8 ${isSelected ? 'text-blue-900 font-medium' : 'text-blue-900'}`}>
                    {opt}
                  </span>
                  {isSelected && (
                    <div className="absolute right-4 text-blue-600">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      case 'dropdown':
        const dropdownOptions = question.properties.choices || [];
        return (
          <div className="flex flex-col gap-2 mt-8 max-w-[360px]">
            {dropdownOptions.map((option: string, idx: number) => {
              const isSelected = value === option;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    onChange(option);
                    setTimeout(() => onConfirm(), 400);
                  }}
                  className={`group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm ${
                    isSelected
                      ? 'bg-blue-600/10 border-blue-600'
                      : 'bg-blue-600/5 border-transparent hover:bg-blue-600/10 hover:border-blue-600/30'
                  }`}
                >
                  <div className={`flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-blue-900/20 text-blue-900 group-hover:border-blue-600/50'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className={`ml-3 text-lg leading-tight w-full pr-8 ${isSelected ? 'text-blue-900 font-medium' : 'text-blue-900'}`}>
                    {option}
                  </span>
                  {isSelected && (
                    <div className="absolute right-4 text-blue-600">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      case 'rating':
        return (
          <div className="flex flex-wrap gap-2 mt-8 max-w-lg">
            {[1, 2, 3, 4, 5].map((num) => {
              const isSelected = parseInt(value) >= num;
              return (
                <button
                  key={num}
                  onClick={() => {
                    onChange(num.toString());
                    setTimeout(() => onConfirm(), 400);
                  }}
                  className="p-2 outline-none transition-transform hover:-translate-y-1"
                >
                  <svg 
                    className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors ${isSelected ? 'text-blue-600' : 'text-blue-600/20 hover:text-blue-600/40'}`} 
                    fill="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>
              );
            })}
          </div>
        );
      case 'file_upload':
        return <FileUploadInput value={value} onChange={onChange} onConfirm={onConfirm} question={question} />;
      default:
        return null;
    }
  };

  const showOkButton = ['short_text', 'long_text', 'email', 'number'].includes(question.type);
  const isAnswered = value.trim() !== '';

  return (
    <div className="w-full max-w-[720px] mx-auto px-6 sm:px-8">
      <div className="flex items-start">
        <div className="flex items-center text-blue-600 shrink-0 mr-2 sm:mr-4 mt-1 sm:mt-1.5">
          <span className="text-xl sm:text-2xl font-bold tracking-tighter">{question.order + 1}</span>
          <span className="ml-1 sm:ml-2 text-xl sm:text-2xl font-normal">→</span>
        </div>
        <div className="flex-1 w-full">
          <h1 className="text-2xl sm:text-3xl md:text-[32px] font-normal text-gray-900 leading-[1.3]">
            {question.title}
            {question.is_required && <span className="text-blue-600 ml-2 font-light text-2xl">*</span>}
          </h1>
          {question.description && (
            <p className="text-lg sm:text-xl font-light text-gray-500 mt-2 sm:mt-3 leading-relaxed">
              {question.description}
            </p>
          )}
          
          {renderInput()}

          {showOkButton && (
            <div className="mt-8 sm:mt-10 flex items-center gap-4">
              <button
                onClick={onConfirm}
                disabled={question.is_required && !isAnswered}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-md font-bold text-[19px] hover:bg-blue-700 disabled:opacity-30 transition-all shadow-sm focus:outline-none"
              >
                OK <Check className="w-6 h-6 stroke-[3]" />
              </button>
              <div className="hidden sm:flex items-center text-sm text-gray-500 font-medium">
                press <span className="font-bold text-gray-800 ml-1">Enter ↵</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── File Upload Sub-component ────────────────────────────────────────────────

function FileUploadInput({
  value,
  onChange,
  onConfirm,
  question,
}: {
  value: string;
  onChange: (v: string) => void;
  onConfirm: () => void;
  question: Question;
}) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setFileName(file.name);
    // Store filename as the answer value; actual upload handled by backend endpoint
    onChange(file.name);
    // Also upload the file to the server
    const formData = new FormData();
    formData.append('file', file);
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    fetch(`${apiBase}/upload`, { method: 'POST', body: formData }).catch(() => {});
  };

  const clear = () => {
    setFileName(null);
    onChange('');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="mt-8 max-w-md">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files[0];
          if (f) handleFile(f);
        }}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
          dragging ? 'border-blue-600 bg-blue-50' : 'border-blue-200 hover:border-blue-400'
        }`}
        onClick={() => fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        {fileName ? (
          <div className="flex flex-col items-center gap-3">
            <File className="w-10 h-10 text-blue-600" />
            <p className="text-base font-medium text-gray-800 break-all">{fileName}</p>
            <button
              onClick={(e) => { e.stopPropagation(); clear(); }}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium"
            >
              <X className="w-4 h-4" /> Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-10 h-10 text-blue-300" />
            <p className="text-lg font-light text-gray-500">
              Drop a file here, or <span className="text-blue-600 font-medium">browse</span>
            </p>
            <p className="text-sm text-gray-400">Any file up to 10 MB</p>
          </div>
        )}
      </div>

      {value && (
        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={onConfirm}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-md font-bold text-[19px] hover:bg-blue-700 transition-all shadow-sm"
          >
            OK <Check className="w-6 h-6 stroke-[3]" />
          </button>
          <span className="text-sm text-gray-500 hidden sm:block">
            press <span className="font-bold text-gray-800">Enter ↵</span>
          </span>
        </div>
      )}
    </div>
  );
}
