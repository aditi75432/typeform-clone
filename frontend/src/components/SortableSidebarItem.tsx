// frontend/src/components/SortableSidebarItem.tsx
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Type, List, Hash, ToggleLeft, Star, AlignLeft, Mail, ChevronDown } from 'lucide-react';
import { QuestionType } from '@/types';

interface Props {
  id: string; // Required by dnd-kit
  index: number;
  title: string;
  type: QuestionType;
  isActive: boolean;
  onClick: () => void;
  onDelete: () => void;
}

// A helper to map our question types to nice icons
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
    default: return <Type className="w-4 h-4" />;
  }
};

export function SortableSidebarItem({ id, index, title, type, isActive, onClick, onDelete }: Props) {
  // useSortable hooks this component into the dnd-kit engine
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  // Apply the physical movement transformations calculated by dnd-kit
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    // Bring the dragged item to the front and lower its opacity slightly
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={`group flex items-center justify-between px-2.5 py-2 mb-1 rounded-lg cursor-pointer transition-colors ${
        isActive
          ? 'bg-blue-50 ring-1 ring-blue-200'
          : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-2 overflow-hidden">
        {/* The Drag Handle: We attach 'listeners' here so you can only drag by the handle, 
            allowing the rest of the card to be clickable for selection */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          onClick={(e) => e.stopPropagation()} // Prevent selecting the item when starting a drag
        >
          <GripVertical className="w-4 h-4" />
        </div>

        <div className={`flex items-center justify-center w-6 h-6 rounded-md shrink-0 ${isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
          {getQuestionIcon(type)}
        </div>

        <span className={`text-sm truncate max-w-[140px] ${isActive ? 'font-semibold text-[#262627]' : 'font-medium text-gray-600'}`}>
          {title || 'Untitled question'}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        title="Delete question"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
