import { useState, useRef, useEffect } from 'react';
import { useTodos } from '../contexts/TodoContext';
import { useTheme } from '../contexts/ThemeContext';

interface TodoPanelProps {
  onClose: () => void;
}

export default function TodoPanel({ onClose }: TodoPanelProps) {
  const { theme } = useTheme();
  const { 
    todos, 
    addTodo, 
    toggleTodo, 
    deleteTodo, 
    toggleFocusedTodo,
    clearCompleted,
  } = useTodos();
  
  const [newTodoText, setNewTodoText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const incompleteTodos = todos.filter(t => !t.completed);
  const completedTodos = todos.filter(t => t.completed);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodoText.trim()) {
      addTodo(newTodoText);
      setNewTodoText('');
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
        onClick={onClose}
      />
      
      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md px-4 sm:px-0"
        style={{ animation: 'fadeIn 0.15s ease' }}
      >
        <div 
          className="rounded-2xl overflow-hidden"
          style={{ 
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4)',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
            <div className="flex items-center gap-3">
              <span className="text-lg">📋</span>
              <span className="font-medium" style={{ color: theme.colors.text }}>Tasks</span>
              {incompleteTodos.length > 0 && (
                <span 
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${theme.colors.accent}20`, color: theme.colors.accent }}
                >
                  {incompleteTodos.length}
                </span>
              )}
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg hover:bg-white/10"
              style={{ color: theme.colors.textMuted }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
              </svg>
            </button>
          </div>

          {/* Add task */}
          <form onSubmit={handleSubmit} className="px-5 py-3" style={{ borderBottom: `1px solid ${theme.colors.border}30` }}>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="text-lg transition-transform hover:scale-110 active:scale-95"
                style={{ color: theme.colors.accent }}
              >
                +
              </button>
              <input
                ref={inputRef}
                type="text"
                placeholder="Add a task..."
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: theme.colors.text }}
              />
            </div>
          </form>

          {/* Todo list */}
          <div className="flex-1 overflow-y-auto">
            {todos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-6">
                <span className="text-3xl mb-2 opacity-30">✓</span>
                <p className="text-sm" style={{ color: theme.colors.textMuted }}>No tasks yet</p>
              </div>
            ) : (
              <div className="py-2">
                {/* Incomplete */}
                {incompleteTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-3 px-5 py-2.5 hover:bg-white/5 transition-colors"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors hover:border-opacity-100"
                      style={{ 
                        borderColor: todo.isFocused ? theme.colors.accent : `${theme.colors.border}`,
                      }}
                    />
                    <span 
                      className="flex-1 text-sm"
                      style={{ color: theme.colors.text }}
                    >
                      {todo.text}
                    </span>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => toggleFocusedTodo(todo.id)}
                        className="p-1 rounded hover:bg-white/10"
                        style={{ color: todo.isFocused ? theme.colors.accent : theme.colors.textMuted }}
                        title={todo.isFocused ? 'Unfocus' : 'Focus'}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={todo.isFocused ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="p-1 rounded hover:bg-white/10"
                        style={{ color: theme.colors.textMuted }}
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                        </svg>
                      </button>
                    </div>
                    
                    {/* Focus badge */}
                    {todo.isFocused && (
                      <span 
                        className="text-[10px] px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: `${theme.colors.accent}20`, color: theme.colors.accent }}
                      >
                        Focus
                      </span>
                    )}
                  </div>
                ))}

                {/* Completed section */}
                {completedTodos.length > 0 && (
                  <>
                    <div 
                      className="px-5 py-2 mt-2 flex items-center justify-between"
                      style={{ borderTop: `1px solid ${theme.colors.border}30` }}
                    >
                      <span className="text-xs" style={{ color: theme.colors.textMuted }}>
                        Completed ({completedTodos.length})
                      </span>
                      <button
                        onClick={clearCompleted}
                        className="text-xs hover:underline"
                        style={{ color: theme.colors.textMuted }}
                      >
                        Clear
                      </button>
                    </div>
                    
                    {completedTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className="group flex items-center gap-3 px-5 py-2 hover:bg-white/5 transition-colors"
                      >
                        <button
                          onClick={() => toggleTodo(todo.id)}
                          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `${theme.colors.accent}30` }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={theme.colors.accent} strokeWidth="3">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        </button>
                        <span 
                          className="flex-1 text-sm line-through"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {todo.text}
                        </span>
                        <button
                          onClick={() => deleteTodo(todo.id)}
                          className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-opacity"
                          style={{ color: theme.colors.textMuted }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translate(-50%, -48%) scale(0.98); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        `}</style>
      </div>
    </>
  );
}
