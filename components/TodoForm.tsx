import React, { useState } from 'react';
import { Button } from './Button';
import { TodoErrors } from '../types';
import { Plus } from 'lucide-react';

interface TodoFormProps {
  onAdd: (text: string) => void;
}

export const TodoForm: React.FC<TodoFormProps> = ({ onAdd }) => {
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<TodoErrors>({});

  const validate = (): boolean => {
    const newErrors: TodoErrors = {};
    if (!text.trim()) {
      newErrors.text = 'Task description is required';
    } else if (text.length < 3) {
      newErrors.text = 'Task must be at least 3 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onAdd(text);
      setText('');
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8 bg-neutral-900 p-6 rounded-xl shadow-lg border border-neutral-800">
      <div className="flex flex-col gap-2">
        <label htmlFor="new-todo" className="block text-sm font-medium text-neutral-400">
          ADD NEW TASK
        </label>
        <div className="flex gap-2">
          <input
            id="new-todo"
            type="text"
            className={`flex-1 block w-full rounded-lg bg-neutral-800 border-neutral-700 shadow-sm text-neutral-100 placeholder-neutral-500 focus:border-yellow-400 focus:ring-yellow-400 sm:text-sm px-4 py-3 border transition-colors ${errors.text ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
            placeholder="What needs to be done?"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (errors.text) setErrors({});
            }}
          />
          <Button type="submit" className="px-6">
            <Plus className="w-5 h-5 mr-1" />
            ADD
          </Button>
        </div>
        {errors.text && (
          <p className="mt-1 text-sm text-red-500 animate-pulse font-medium">
            {errors.text}
          </p>
        )}
      </div>
    </form>
  );
};