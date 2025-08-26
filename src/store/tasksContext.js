import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { loadTasks, saveTasks } from "../services/tasksStorage";
import { STATUSES } from "../constants/todo";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const TasksCtx = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case "LOAD":
      return Array.isArray(action.payload) ? action.payload : [];
    case "ADD":
      return [action.payload, ...state];
    case "UPDATE":
      return state.map((t) =>
        t.id === action.payload.id ? { ...t, ...action.payload } : t
      );
    case "DELETE":
      return state.filter((t) => t.id !== action.payload);
    case "TOGGLE": {
      const t = state.find((x) => x.id === action.payload);
      const i = STATUSES.indexOf(t.status);
      return state.map((x) =>
        x.id === action.payload
          ? { ...x, status: STATUSES[(i + 1) % STATUSES.length] }
          : x
      );
    }
    default:
      return state;
  }
}

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(reducer, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        dispatch({ type: "LOAD", payload: await loadTasks() });
      } catch {
        setError("Impossible de charger les tâches locales.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loading)
      saveTasks(tasks).catch(() =>
        setError("Impossible d'enregistrer les tâches.")
      );
  }, [tasks, loading]);

  const api = useMemo(
    () => ({
      tasks,
      loading,
      error,
      add(task) {
        dispatch({
          type: "ADD",
          payload: { ...task, id: uid(), createdAt: Date.now() },
        });
      },
      update(task) {
        dispatch({ type: "UPDATE", payload: task });
      },
      remove(id) {
        dispatch({ type: "DELETE", payload: id });
      },
      toggle(id) {
        dispatch({ type: "TOGGLE", payload: id });
      },
      setError,
    }),
    [tasks, loading, error]
  );

  return <TasksCtx.Provider value={api}>{children}</TasksCtx.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksCtx);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}
