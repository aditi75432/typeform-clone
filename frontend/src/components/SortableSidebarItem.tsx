// frontend/src/components/SortableSidebarItem.tsx
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Type, List, Hash, ToggleLeft, Star, AlignLeft, Mail } from 'lucide-react';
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
      className={`group flex items-center justify-between p-3 mb-2 rounded-lg border cursor-pointer transition-colors ${
        isActive 
          ? 'bg-blue-50 border-blue-200' 
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center gap-3 overflow-hidden">
        {/* The Drag Handle: We attach 'listeners' here so you can only drag by the handle, 
            allowing the rest of the card to be clickable for selection */}
        <div 
          {...attributes} 
          {...listeners} 
          className="cursor-grab text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()} // Prevent selecting the item when starting a drag
        >
          <GripVertical className="w-4 h-4" />
        </div>
        
        <div className={`flex items-center justify-center w-6 h-6 rounded ${isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
          {getQuestionIcon(type)}
        </div>
        
        <span className="text-sm font-medium text-gray-700 truncate max-w-[120px]">
          {title || 'Empty Question'}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Delete question"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}