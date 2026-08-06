// frontend/src/components/FormQuestion.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Question, FormTheme, DEFAULT_THEME } from '@/types';
import { Check, Upload, X as XIcon, FileText } from 'lucide-react';

interface Props {
  question: Question;
  value: string;
  onChange: (val: string) => void;
  onConfirm: () => void;
  theme?: FormTheme;
}

export function FormQuestion({ question, value, onChange, onConfirm, theme }: Props) {
  const t = theme ?? DEFAULT_THEME;
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => (inputRef.current as HTMLElement)?.focus(), 400);
    }
  }, [question.id]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.nativeEvent as any).isComposing || (e as any).keyCode === 229) return;
    if (e.key === 'Enter') {
      if (question.type === 'long_text' && e.shiftKey) return;
      e.preventDefault();
      if (value.trim() !== '' || !question.is_required) onConfirm();
    }
  };

  // File upload handler — stores file as a data URL in `value`
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxBytes = (question.properties.max_size_mb ?? 10) * 1024 * 1024;
    if (file.size > maxBytes) {
      onChange('');
      setFileName(null);
      alert(`File exceeds the ${question.properties.max_size_mb ?? 10} MB limit.`);
      return;
    }
    // Store file name as the value (backend stores strings; real upload would use blob storage)
    setFileName(file.name);
    onChange(`[FILE]:${file.name}`);
  };

  const clearFile = () => {
    setFileName(null);
    onChange('');
  };

  const accentStyle = { color: t.accent_color };
  const accentBg = t.accent_color;

  const renderInput = () => {
    switch (question.type) {
      case 'short_text':
      case 'email':
      case 'number':
        return (
          <div className="mt-8 max-w-[100%] sm:max-w-[80%]">
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type={
                question.type === 'email'
                  ? 'email'
                  : question.type === 'number'
                  ? 'number'
                  : 'text'
              }
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer here..."
              style={{ color: t.text_color, borderColor: `${t.accent_color}33` }}
              className="w-full text-3xl sm:text-4xl font-light bg-transparent border-b-[2px] pb-3 focus:outline-none transition-colors placeholder-opacity-20"
            />
          </div>
        );

      case 'long_text':
        return (
          <div className="mt-8 max-w-[100%] sm:max-w-[80%]">
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer here... (Shift+Enter for new line)"
              rows={2}
              style={{ color: t.text_color, borderColor: `${t.accent_color}33` }}
              className="w-full text-2xl sm:text-3xl font-light bg-transparent border-b-[2px] pb-3 focus:outline-none transition-colors placeholder-opacity-20 resize-none overflow-hidden"
            />
          </div>
        );

      case 'multiple_choice': {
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
                  style={
                    isSelected
                      ? { borderColor: t.accent_color, background: `${t.accent_color}18` }
                      : { borderColor: 'transparent' }
                  }
                  className="group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm bg-black/5 hover:bg-black/10"
                >
                  <div
                    style={
                      isSelected
                        ? { background: t.accent_color, borderColor: t.accent_color, color: '#fff' }
                        : { background: '#fff', color: t.text_color }
                    }
                    className="flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0 transition-colors"
                  >
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span style={{ color: t.text_color }} className="ml-3 text-lg leading-tight w-full pr-8">
                    {choice}
                  </span>
                  {isSelected && (
                    <div style={accentStyle} className="absolute right-4">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      case 'yes_no':
        return (
          <div className="flex flex-col gap-2 mt-8 max-w-[320px]">
            {['Yes', 'No'].map((opt, idx) => {
              const isSelected = value === opt;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    onChange(opt);
                    setTimeout(() => onConfirm(), 400);
                  }}
                  style={
                    isSelected
                      ? { borderColor: t.accent_color, background: `${t.accent_color}18` }
                      : { borderColor: 'transparent' }
                  }
                  className="group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm bg-black/5 hover:bg-black/10"
                >
                  <div
                    style={
                      isSelected
                        ? { background: t.accent_color, borderColor: t.accent_color, color: '#fff' }
                        : { background: '#fff', color: t.text_color }
                    }
                    className="flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0"
                  >
                    {idx === 0 ? 'Y' : 'N'}
                  </div>
                  <span style={{ color: t.text_color }} className="ml-3 text-lg leading-tight">
                    {opt}
                  </span>
                  {isSelected && (
                    <div style={accentStyle} className="absolute right-4">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );

      case 'dropdown': {
        const opts = question.properties.choices || [];
        return (
          <div className="flex flex-col gap-2 mt-8 max-w-[360px]">
            {opts.map((option: string, idx: number) => {
              const isSelected = value === option;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    onChange(option);
                    setTimeout(() => onConfirm(), 400);
                  }}
                  style={
                    isSelected
                      ? { borderColor: t.accent_color, background: `${t.accent_color}18` }
                      : { borderColor: 'transparent' }
                  }
                  className="group relative flex items-center w-full min-h-[48px] p-2 rounded-md border text-left transition-all duration-200 shadow-sm bg-black/5 hover:bg-black/10"
                >
                  <div
                    style={
                      isSelected
                        ? { background: t.accent_color, borderColor: t.accent_color, color: '#fff' }
                        : { background: '#fff', color: t.text_color }
                    }
                    className="flex items-center justify-center w-7 h-7 rounded-[4px] border text-xs font-bold shrink-0"
                  >
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span style={{ color: t.text_color }} className="ml-3 text-lg leading-tight">
                    {option}
                  </span>
                  {isSelected && (
                    <div style={accentStyle} className="absolute right-4">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      case 'rating': {
        const scale = question.properties.scale ?? 5;
        return (
          <div className="flex flex-wrap gap-2 mt-8 max-w-lg">
            {Array.from({ length: scale }, (_, i) => i + 1).map((num) => {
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
                    style={{ color: isSelected ? t.accent_color : `${t.accent_color}33` }}
                    className="w-10 h-10 sm:w-12 sm:h-12 transition-colors"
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
      }

      case 'date':
      case 'time':
        return (
          <div className="mt-8 max-w-[100%] sm:max-w-[80%]">
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type={question.type}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ color: t.text_color, borderColor: `${t.accent_color}33` }}
              className="w-full text-2xl font-light bg-transparent border-b-[2px] pb-3 focus:outline-none transition-colors"
            />
          </div>
        );

      case 'file_upload':
        return (
          <div className="mt-8 max-w-sm">
            {fileName ? (
              <div
                style={{ borderColor: `${t.accent_color}55`, background: `${t.accent_color}0d` }}
                className="flex items-center gap-3 px-4 py-3 border-2 rounded-xl"
              >
                <FileText style={{ color: t.accent_color }} className="w-5 h-5 shrink-0" />
                <span style={{ color: t.text_color }} className="text-sm font-medium flex-1 truncate">
                  {fileName}
                </span>
                <button
                  onClick={clearFile}
                  style={{ color: t.text_color }}
                  className="opacity-50 hover:opacity-100 transition-opacity"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label
                style={{ borderColor: `${t.accent_color}44` }}
                className="flex flex-col items-center gap-3 px-8 py-10 border-2 border-dashed rounded-xl cursor-pointer hover:opacity-80 transition-opacity text-center"
              >
                <div
                  style={{ background: `${t.accent_color}18` }}
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                >
                  <Upload style={{ color: t.accent_color }} className="w-6 h-6" />
                </div>
                <div>
                  <p style={{ color: t.text_color }} className="text-sm font-semibold">
                    Click to upload
                  </p>
                  <p style={{ color: `${t.text_color}80` }} className="text-xs mt-0.5">
                    Max {question.properties.max_size_mb ?? 10} MB
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept={question.properties.allowed_types}
                  onChange={handleFileChange}
                />
              </label>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const showOkButton = ['short_text', 'long_text', 'email', 'number', 'date', 'time', 'file_upload'].includes(
    question.type
  );
  const isAnswered = value.trim() !== '';

  return (
    <div className="w-full max-w-[720px] mx-auto px-6 sm:px-8">
      <div className="flex items-start">
        <div style={accentStyle} className="flex items-center shrink-0 mr-2 sm:mr-4 mt-1 sm:mt-1.5">
          <span className="text-xl sm:text-2xl font-bold tracking-tighter">{question.order + 1}</span>
          <span className="ml-1 sm:ml-2 text-xl sm:text-2xl font-normal">→</span>
        </div>
        <div className="flex-1 w-full">
          <h1
            style={{ color: t.text_color }}
            className="text-2xl sm:text-3xl md:text-[32px] font-normal leading-[1.3]"
          >
            {question.title}
            {question.is_required && (
              <span style={accentStyle} className="ml-2 font-light text-2xl">
                *
              </span>
            )}
          </h1>
          {question.description && (
            <p
              style={{ color: `${t.text_color}99` }}
              className="text-lg sm:text-xl font-light mt-2 sm:mt-3 leading-relaxed"
            >
              {question.description}
            </p>
          )}

          {renderInput()}

          {showOkButton && (
            <div className="mt-8 sm:mt-10 flex items-center gap-4">
              <button
                onClick={onConfirm}
                disabled={question.is_required && !isAnswered}
                style={{ background: accentBg }}
                className="flex items-center justify-center gap-2 text-white px-6 py-3 rounded-md font-bold text-[19px] hover:opacity-90 disabled:opacity-30 transition-all shadow-sm focus:outline-none"
              >
                OK <Check className="w-6 h-6 stroke-[3]" />
              </button>
              <div className="hidden sm:flex items-center text-sm font-medium" style={{ color: `${t.text_color}99` }}>
                press{' '}
                <span style={{ color: t.text_color }} className="font-bold ml-1">
                  Enter ↵
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
