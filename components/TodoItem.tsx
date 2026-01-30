import React, { useState } from 'react';
import { Todo } from '../types';
import { Button } from './Button';
import { Check, Trash2, Wand2, X, Save, Edit2 } from 'lucide-react';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newText: string) => void;
  onAiSuggest: (id: string) => void;
  isProcessingAi: boolean;
}

export const TodoItem: React.FC<TodoItemProps> = ({ 
  todo, 
  onToggle, 
  onDelete, 
  onEdit,
  onAiSuggest,
  isProcessingAi
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);

  const handleSave = () => {
    if (editText.trim()) {
      onEdit(todo.id, editText);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditText(todo.text);
    setIsEditing(false);
  };

  return (
    <div className={`group bg-neutral-900 rounded-lg border p-4 transition-all duration-200 hover:shadow-lg hover:border-yellow-400/30 ${todo.completed ? 'opacity-60 border-neutral-800' : 'border-neutral-800'}`}>
      <div className="flex items-start items-center gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-all duration-200 ${
            todo.completed 
              ? 'bg-yellow-400 border-yellow-400 text-black' 
              : 'border-neutral-600 bg-transparent text-transparent hover:border-yellow-400'
          }`}
        >
          <Check className="w-4 h-4" strokeWidth={4} />
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex gap-2">
              <input 
                type="text" 
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="flex-1 bg-neutral-800 border-neutral-600 text-neutral-100 rounded-md shadow-sm focus:border-yellow-400 focus:ring-yellow-400 text-sm py-1 px-2 border outline-none"
                autoFocus
              />
              <Button size="sm" variant="ghost" onClick={handleSave} className="p-1 text-green-500 hover:text-green-400">
                <Save className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={handleCancel} className="p-1 text-red-500 hover:text-red-400">
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div>
              <p className={`text-base font-medium truncate transition-all ${todo.completed ? 'text-neutral-500 line-through decoration-neutral-600' : 'text-neutral-200'}`}>
                {todo.text}
              </p>
              <p className="text-xs text-neutral-500 mt-0.5 font-mono">
                {new Date(todo.createdAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className={`flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity`}>
          {!isEditing && !todo.completed && (
             <>
               <Button 
                variant="ghost" 
                className="text-yellow-400 hover:text-yellow-300 hover:bg-neutral-800"
                onClick={() => onAiSuggest(todo.id)}
                isLoading={isProcessingAi}
                title="AI Breakdown"
              >
                {!isProcessingAi && <Wand2 className="w-4 h-4" />}
              </Button>
               <Button variant="ghost" onClick={() => setIsEditing(true)}>
                <Edit2 className="w-4 h-4" />
              </Button>
             </>
          )}
         
          <Button variant="ghost" className="text-red-500 hover:text-red-400 hover:bg-red-900/20" onClick={() => onDelete(todo.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Subtasks (AI Generated) */}
      {todo.subtasks && todo.subtasks.length > 0 && (
        <div className="mt-4 ml-3 pl-6 border-l border-neutral-800">
           <p className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest mb-3">AI Breakdown</p>
           <ul className="space-y-2">
             {todo.subtasks.map((sub, idx) => (
               <li key={idx} className="text-sm text-neutral-400 flex items-start gap-3">
                 <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-[0_0_5px_rgba(250,204,21,0.5)]"></span>
                 <span>{sub.text}</span>
               </li>
             ))}
           </ul>
        </div>
      )}
    </div>
  );
};