'use client';

import React from 'react';
import { FormThemeSettings } from '@/types';

interface Props {
  theme: Partial<FormThemeSettings>;
  onChange: (updates: Partial<FormThemeSettings>) => void;
}

const PRESET_BG_COLORS = [
  { label: 'White', value: '#ffffff' },
  { label: 'Midnight', value: '#0f0f10' },
  { label: 'Ocean', value: '#0c1a2e' },
  { label: 'Forest', value: '#0a1f0f' },
  { label: 'Blush', value: '#fdf2f5' },
  { label: 'Sand', value: '#fdf6e3' },
  { label: 'Slate', value: '#f1f5f9' },
  { label: 'Indigo', value: '#1e1b4b' },
];

const PRESET_BUTTON_COLORS = [
  { label: 'Blue', value: '#2563eb' },
  { label: 'Black', value: '#111111' },
  { label: 'Violet', value: '#7c3aed' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Teal', value: '#0d9488' },
  { label: 'Orange', value: '#ea580c' },
];

const FONT_OPTIONS = [
  { label: 'Inter', value: 'Inter' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'Space Grotesk', value: 'Space Grotesk' },
  { label: 'DM Sans', value: 'DM Sans' },
  { label: 'Roboto Mono', value: 'Roboto Mono' },
  { label: 'Merriweather', value: 'Merriweather' },
];

export function ThemePanel({ theme, onChange }: Props) {
  const bg = theme.backgroundColor ?? '#ffffff';
  const btn = theme.buttonColor ?? '#2563eb';
  const font = theme.fontFamily ?? 'Inter';
  const qColor = theme.questionColor ?? '#111827';

  return (
    <div className="space-y-6">
      {/* Background color */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Background color
        </p>
        <div className="grid grid-cols-4 gap-2 mb-2">
          {PRESET_BG_COLORS.map((c) => (
            <button
              key={c.value}
              title={c.label}
              onClick={() => onChange({ backgroundColor: c.value })}
              className={`h-9 w-full rounded-lg border-2 transition-all ${
                bg === c.value
                  ? 'border-blue-600 scale-105 shadow-md'
                  : 'border-transparent hover:border-gray-300'
              }`}
              style={{ background: c.value }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <label className="text-xs text-gray-500">Custom:</label>
          <input
            type="color"
            value={bg}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border border-gray-200 bg-transparent p-0.5"
          />
          <span className="text-xs font-mono text-gray-400">{bg}</span>
        </div>
      </div>

      {/* Button color */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Button color
        </p>
        <div className="grid grid-cols-3 gap-2 mb-2">
          {PRESET_BUTTON_COLORS.map((c) => (
            <button
              key={c.value}
              title={c.label}
              onClick={() => onChange({ buttonColor: c.value })}
              className={`h-8 rounded-lg border-2 flex items-center justify-center text-white text-xs font-bold transition-all ${
                btn === c.value
                  ? 'border-blue-600 scale-105 shadow-md'
                  : 'border-transparent hover:border-gray-300'
              }`}
              style={{ background: c.value }}
            >
              OK
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <label className="text-xs text-gray-500">Custom:</label>
          <input
            type="color"
            value={btn}
            onChange={(e) => onChange({ buttonColor: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border border-gray-200 bg-transparent p-0.5"
          />
          <span className="text-xs font-mono text-gray-400">{btn}</span>
        </div>
      </div>

      {/* Question text color */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Question text color
        </p>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={qColor}
            onChange={(e) => onChange({ questionColor: e.target.value })}
            className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 bg-transparent p-0.5"
          />
          <span className="text-xs font-mono text-gray-400">{qColor}</span>
        </div>
      </div>

      {/* Font family */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Font
        </p>
        <div className="space-y-1.5">
          {FONT_OPTIONS.map((f) => (
            <button
              key={f.value}
              onClick={() => onChange({ fontFamily: f.value })}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm border transition-all ${
                font === f.value
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
              }`}
            >
              <span style={{ fontFamily: f.value }}>{f.label}</span>
              {font === f.value && (
                <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Preview</p>
        <div
          className="rounded-xl p-5 border border-gray-200 overflow-hidden"
          style={{ backgroundColor: bg, fontFamily: font }}
        >
          <div
            className="text-lg font-normal leading-snug mb-4"
            style={{ color: qColor }}
          >
            How did you hear about us?
          </div>
          <button
            className="flex items-center gap-1.5 px-4 py-2 rounded text-white text-sm font-bold shadow"
            style={{ backgroundColor: btn }}
          >
            OK ✓
          </button>
        </div>
      </div>
    </div>
  );
}
