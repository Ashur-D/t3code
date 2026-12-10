import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { resolveStorage } from "./lib/storage";
import { randomUUID } from "./lib/utils";

const TODO_STORAGE_KEY = "t3code:todos:v1";

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

interface TodoStoreState {
  items: TodoItem[];
  /** Adds a trimmed item; empty input and overflow return null. */
  add: (text: string) => string | null;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clearCompleted: () => void;
}

/** A bound keeps the list from growing without limit in localStorage. */
const MAX_TODOS = 500;

export const useTodoStore = create<TodoStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (text) => {
        const trimmed = text.trim();
        if (trimmed.length === 0 || get().items.length >= MAX_TODOS) return null;
        const item: TodoItem = {
          id: randomUUID(),
          text: trimmed,
          done: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ items: [...state.items, item] }));
        return item.id;
      },
      toggle: (id) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
        })),
      remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clearCompleted: () => set((state) => ({ items: state.items.filter((item) => !item.done) })),
    }),
    {
      name: TODO_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() =>
        resolveStorage(typeof window !== "undefined" ? window.localStorage : undefined),
      ),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function openTodoCount(items: ReadonlyArray<TodoItem>): number {
  return items.reduce((count, item) => (item.done ? count : count + 1), 0);
}
