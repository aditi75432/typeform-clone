// frontend/src/components/SortableSidebarItem.tsx
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Type, List, Hash, ToggleLeft, Star, AlignLeft, Mail, ChevronDown, Paperclip } from 'lucide-react';
import { QuestionType } from '@/types';

interface Props {
  id: string;
  index: number;
  title: string;
  type: QuestionType;
  isActive: boolean;
  onClick: () => void;
  onDelete: () => void;
}

const getQuestionIcon = (type: QuestionType) => {
  switch (type) {
    case 'short_text': return <Type className="w-4 h-4" />;
    case 'long_text': return <AlignLeft className="w-4 h-4" />;
    case 'multiple_choice': return <List className="w-4 h-4" />;
    case 'dropdown': return <ChevronDown className="w-4 h-4" />;
    case 'number': return <Hash className="w-4 h-4" />;
    case 'yes_no': return <ToggleLeft className="w-4 h-4" />;
    case 'rating': return <Star className="w-4 h-4" />;
    case 'email': return <Mail className="w-4 h-4" />;
    case 'file_upload': return <Paperclip className="w-4 h-4" />;
    default: return <Type className="w-4 h-4" />;
  }
};

export function SortableSidebarItem({ id, index, title, type, isActive, onClick, onDelete }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        backgroundColor: isActive ? 'var(--surface)' : 'transparent',
        outline: isActive ? '1px solid var(--border)' : 'none',
      }}
      onClick={onClick}
      className="group flex items-center justify-between px-2.5 py-2 mb-1 rounded-lg cursor-pointer transition-colors hover:bg-[var(--surface)]"
    >
      <div className="flex items-center gap-2 overflow-hidden">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          style={{ color: 'var(--border)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </div>

        <div
          className="flex items-center justify-center w-6 h-6 rounded-md shrink-0"
          style={{
            backgroundColor: isActive ? 'rgba(37,99,235,0.12)' : 'var(--surface)',
            color: isActive ? '#2563eb' : 'var(--muted)',
          }}
        >
          {getQuestionIcon(type)}
        </div>

        <span
          className="text-sm truncate max-w-[140px]"
          style={{
            fontWeight: isActive ? 600 : 500,
            color: isActive ? 'var(--fg)' : 'var(--muted)',
          }}
        >
          {title || 'Untitled question'}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hover:text-red-500"
        style={{ color: 'var(--border)' }}
        title="Delete question"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
