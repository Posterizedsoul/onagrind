import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  isToday: boolean;
  isFocused: boolean;
}

interface TodoContextType {
  todos: TodoItem[];
  addTodo: (text: string, isToday?: boolean) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  reorderTodos: (fromIndex: number, toIndex: number) => void;
  toggleFocusedTodo: (id: string) => void;
  focusedTodos: TodoItem[];
  clearCompleted: () => void;
  exportTodos: () => string;
  importTodos: (json: string) => boolean;
}

const TodoContext = createContext<TodoContextType | null>(null);

const STORAGE_KEY = 'focus-clock-todos';

// Load todos from localStorage
const loadTodos = (): TodoItem[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Reset isToday if it's a new day
      const today = new Date().toDateString();
      const lastVisit = localStorage.getItem('focus-clock-last-visit');
      if (lastVisit !== today) {
        localStorage.setItem('focus-clock-last-visit', today);
        // Keep isToday for items, but user can manage them
      }
      return parsed;
    }
  } catch {
    // Ignore errors
  }
  return [];
};

// Save todos to localStorage
const saveTodos = (todos: TodoItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
};

// Generate unique ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<TodoItem[]>(loadTodos);

  // Save to localStorage whenever todos change
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const addTodo = useCallback((text: string, isToday = true) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newTodo: TodoItem = {
      id: generateId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
      isToday,
      isFocused: false,
    };

    setTodos(prev => [newTodo, ...prev]);
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id 
        ? { ...todo, completed: !todo.completed, isFocused: todo.completed ? todo.isFocused : false } 
        : todo
    ));
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const reorderTodos = useCallback((fromIndex: number, toIndex: number) => {
    setTodos(prev => {
      const result = [...prev];
      const [removed] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, removed);
      return result;
    });
  }, []);

  const toggleFocusedTodo = useCallback((id: string) => {
    setTodos(prev => prev.map(todo => ({
      ...todo,
      isFocused: todo.id === id ? !todo.isFocused : todo.isFocused,
    })));
  }, []);

  const focusedTodos = todos.filter(t => t.isFocused && !t.completed);

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed));
  }, []);

  const exportTodos = useCallback(() => {
    return JSON.stringify(todos, null, 2);
  }, [todos]);

  const importTodos = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json);
      if (!Array.isArray(parsed)) return false;
      
      // Validate structure
      const valid = parsed.every(item => 
        typeof item.id === 'string' &&
        typeof item.text === 'string' &&
        typeof item.completed === 'boolean'
      );
      
      if (!valid) return false;
      
      // Merge or replace - we'll replace for simplicity
      setTodos(parsed.map(item => ({
        id: item.id || generateId(),
        text: item.text,
        completed: item.completed,
        createdAt: item.createdAt || Date.now(),
        isToday: item.isToday ?? true,
        isFocused: false,
      })));
      
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <TodoContext.Provider value={{
      todos,
      addTodo,
      toggleTodo,
      deleteTodo,
      reorderTodos,
      toggleFocusedTodo,
      focusedTodos,
      clearCompleted,
      exportTodos,
      importTodos,
    }}>
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}
