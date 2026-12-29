import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState, transition, type Action, type State } from "./model";
import {
  parseState,
  readState,
  saveState,
  serializeState,
  STORAGE_KEY,
  StorageConflictError,
  type StoragePort,
} from "./storage";
import { recordDiagnostic } from "./diagnostics";
import { trackPrototypeAction } from "../analytics/posthog";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
const READ_ONLY =
  "Inna karta ma prawo zapisu tego scenariusza. Skopiuj niewysłany tekst przed odświeżeniem. Zamknij pozostałe karty prototypu i odśwież tę kartę, aby kontynuować edycję.";
function useStore() {
  const [storage] = useState(browserStorage);
  const [loaded] = useState(() => readState(storage));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const [access, setAccess] = useState("Sprawdzanie prawa zapisu…");
  const latest = useRef(state);
  const lastSaved = useRef(loaded.raw);
  const writable = useRef(false);
  const conflicted = useRef(false);
  const memoryOnly = useRef(false);
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    let disposed = false;
    const controller = new AbortController();
    let release: (() => void) | undefined;
    function conflict() {
      conflicted.current = true;
      writable.current = false;
      setAccess(new StorageConflictError().message);
      recordDiagnostic("storage-conflict");
    }
    function changed(event: StorageEvent) {
      if ((event.key === STORAGE_KEY || event.key === null) && event.newValue !== lastSaved.current)
        conflict();
    }
    window.addEventListener("storage", changed);
    if (!storage || !navigator.locks) {
      memoryOnly.current = true;
      writable.current = true;
      setAccess(
        "Automatyczny zapis jest wyłączony: przeglądarka nie udostępnia bezpiecznej blokady kart lub pamięci. Zmiany zachowasz przez eksport przed zamknięciem strony.",
      );
    } else {
      setAccess(READ_ONLY);
      void navigator.locks
        .request(`${STORAGE_KEY}.writer`, { signal: controller.signal }, async () => {
          if (disposed) return;
          if (storage.getItem(STORAGE_KEY) !== lastSaved.current) {
            conflict();
            return;
          }
          writable.current = true;
          setAccess("");
          await new Promise<void>((resolve) => {
            release = resolve;
          });
        })
        .catch(() => {
          if (disposed) return;
          // A failed lock never grants permission to write shared storage.
          memoryOnly.current = true;
          writable.current = true;
          setAccess(
            "Nie udało się zabezpieczyć zapisu między kartami. Pracujesz w pamięci tej karty; wyeksportuj zmiany przed jej zamknięciem.",
          );
        });
    }
    return () => {
      disposed = true;
      controller.abort();
      writable.current = false;
      release?.();
      window.removeEventListener("storage", changed);
    };
  }, [storage]);
  function commit(next: State, replace = false) {
    // Reject oversized edits before accepting even an in-memory change.
    serializeState(next);
    if (!writable.current || conflicted.current) {
      setError(access || READ_ONLY);
      return false;
    }
    if (!(blocked && !replace) && !memoryOnly.current) {
      try {
        lastSaved.current = saveState(storage, next, lastSaved.current);
        setIssue("");
        if (replace) setBlocked(false);
      } catch (e) {
        if (e instanceof StorageConflictError) {
          conflicted.current = true;
          writable.current = false;
          setAccess(e.message);
          recordDiagnostic("storage-conflict");
          return false;
        }
        setIssue((e as Error).message);
        recordDiagnostic("save-failed");
      }
    }
    latest.current = next;
    setState(next);
    setError("");
    return true;
  }
  function run(action: Action) {
    try {
      const committed = commit(transition(latest.current, action));
      if (committed) trackPrototypeAction(action.type);
      return committed;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      return commit(next, true);
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  return {
    state,
    issue: access || issue,
    error,
    blocked,
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => {
      try {
        return commit(initialState(), true);
      } catch (e) {
        setError((e as Error).message);
        return false;
      }
    },
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
