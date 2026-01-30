import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { FilterType, Todo } from './types';
import { StorageService } from './services/storageService';
import { GeminiService } from './services/geminiService';
import { TodoForm } from './components/TodoForm';
import { TodoItem } from './components/TodoItem';
import { Button } from './components/Button';
import { LayoutList, CheckCircle2, Circle } from 'lucide-react';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);
  const [processingAiId, setProcessingAiId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initial Load
  useEffect(() => {
    const loadedTodos = StorageService.getTodos();
    setTodos(loadedTodos);
  }, []);

  // Persistence Effect
  useEffect(() => {
    StorageService.saveTodos(todos);
  }, [todos]);

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: uuidv4(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos(prev => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const editTodo = (id: string, newText: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, text: newText } : todo
    ));
  };

  const handleAiBreakdown = async (id: string) => {
    const todoToProcess = todos.find(t => t.id === id);
    if (!todoToProcess) return;

    setProcessingAiId(id);
    setError(null);
    try {
      const subtaskTexts = await GeminiService.breakdownTask(todoToProcess.text);
      
      const subtasks: Todo[] = subtaskTexts.map(text => ({
        id: uuidv4(),
        text,
        completed: false,
        createdAt: Date.now()
      }));

      setTodos(prev => prev.map(t => 
        t.id === id ? { ...t, subtasks } : t
      ));
    } catch (err) {
      setError("Failed to generate AI breakdown. Please check your API key.");
    } finally {
      setProcessingAiId(null);
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === FilterType.ACTIVE) return !todo.completed;
    if (filter === FilterType.COMPLETED) return todo.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-neutral-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 text-center sm:text-left sm:flex sm:items-end sm:justify-between border-b border-neutral-800 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-white flex items-center gap-3 justify-center sm:justify-start tracking-tight">
              <LayoutList className="w-10 h-10 text-yellow-400" />
              TASK<span className="text-yellow-400">MASTER</span>
            </h1>
            <p className="mt-2 text-neutral-400 font-medium">
              Dominate your day with <span className="text-yellow-400">AI</span> precision.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 text-sm font-bold bg-neutral-900 text-yellow-400 px-4 py-2 rounded-lg border border-neutral-800 shadow-sm">
             {activeCount} {activeCount === 1 ? 'TASK' : 'TASKS'} LEFT
          </div>
        </div>

        {/* Main Content */}
        <TodoForm onAdd={addTodo} />

        {/* Error Notification */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-lg flex items-center justify-between">
            <p className="text-red-400 text-sm font-medium">{error}</p>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-300">
              <span className="sr-only">Dismiss</span>
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
              <button 
                onClick={() => setFilter(FilterType.ALL)}
                className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all ${filter === FilterType.ALL ? 'bg-yellow-400 text-black shadow-md' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              >
                ALL
              </button>
              <button 
                onClick={() => setFilter(FilterType.ACTIVE)}
                className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all ${filter === FilterType.ACTIVE ? 'bg-yellow-400 text-black shadow-md' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              >
                ACTIVE
              </button>
              <button 
                onClick={() => setFilter(FilterType.COMPLETED)}
                className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all ${filter === FilterType.COMPLETED ? 'bg-yellow-400 text-black shadow-md' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              >
                COMPLETED
              </button>
            </div>
            
            {todos.length > 0 && (
                <button onClick={() => setTodos([])} className="text-xs font-semibold text-red-500 hover:text-red-400 hover:underline px-2">
                    CLEAR ALL
                </button>
            )}
        </div>

        {/* List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-16 bg-neutral-900/50 rounded-xl border border-dashed border-neutral-800">
               <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-neutral-900 mb-4 border border-neutral-800">
                 {filter === FilterType.COMPLETED ? <CheckCircle2 className="h-8 w-8 text-neutral-600" /> : <Circle className="h-8 w-8 text-neutral-600" />}
               </div>
               <h3 className="mt-2 text-lg font-medium text-white">No tasks found</h3>
               <p className="mt-1 text-sm text-neutral-500">Initiate a new objective above.</p>
            </div>
          ) : (
            filteredTodos.map(todo => (
              <TodoItem 
                key={todo.id} 
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
                onAiSuggest={handleAiBreakdown}
                isProcessingAi={processingAiId === todo.id}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default App;