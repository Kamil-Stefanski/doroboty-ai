import { initialState, stateSchema, type State } from "./model";
export const STORAGE_KEY = "doroboty.prototype.v1";
export const MAX_IMPORT_BYTES = 2_000_000;
export class StorageConflictError extends Error {
  constructor() {
    super(
      "Zapis zmienił się w innej karcie. Skopiuj niewysłany tekst, zachowaj kopię tej karty i odśwież stronę. Niczego nie nadpisano.",
    );
  }
}
export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function parseState(raw: string): State {
  if (new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES)
    throw new Error("Plik jest za duży (maksymalnie 2 MB).");
  try {
    const state = stateSchema.parse(JSON.parse(raw));
    // Compact legacy/imported JSON must also fit the canonical export format.
    serializeState(state);
    return state;
  } catch {
    throw new Error(
      "Nieprawidłowy plik lub nieobsługiwana wersja danych. Dotychczasowy stan pozostaje bez zmian.",
    );
  }
}
export function serializeState(state: State) {
  const raw = JSON.stringify(state, null, 2);
  if (new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES)
    throw new Error(
      "Scenariusz przekroczył limit 2 MB. Ta zmiana nie została przyjęta. Skróć treść lub zachowaj kopię dotychczasowego scenariusza.",
    );
  return raw;
}
export function readState(storage: StoragePort | null) {
  if (!storage)
    return {
      state: initialState(),
      issue:
        "Zapis w przeglądarce jest niedostępny. Zmiany zachowasz przez eksport w ustawieniach.",
      blocked: false,
      original: null,
      raw: null,
    };
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
    return {
      state: raw ? parseState(raw) : initialState(),
      issue: "",
      blocked: false,
      original: null,
      raw,
    };
  } catch {
    return {
      state: initialState(),
      issue:
        "Nie udało się odczytać zapisu. Dotychczasowe dane nie zostaną nadpisane. Pobierz je w ustawieniach, a następnie zaimportuj poprawny plik lub zresetuj scenariusz.",
      blocked: true,
      original: raw,
      raw,
    };
  }
}
export function saveState(storage: StoragePort | null, state: State, expectedRaw?: string | null) {
  if (!storage)
    throw new Error(
      "Zapis w przeglądarce jest niedostępny. Wyeksportuj zmiany przed zamknięciem strony.",
    );
  const raw = serializeState(state);
  if (expectedRaw !== undefined && storage.getItem(STORAGE_KEY) !== expectedRaw)
    throw new StorageConflictError();
  try {
    storage.setItem(STORAGE_KEY, raw);
  } catch {
    throw new Error(
      "Nie udało się zapisać zmian w przeglądarce. Wyeksportuj dane przed zamknięciem strony.",
    );
  }
  return raw;
}
