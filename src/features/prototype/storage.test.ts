import { describe, expect, it } from "vitest";
import { initialState } from "./model";
import {
  MAX_IMPORT_BYTES,
  parseState,
  readState,
  saveState,
  serializeState,
  STORAGE_KEY,
  StorageConflictError,
} from "./storage";
function memory(raw: string | null = null) {
  const values = new Map(raw === null ? [] : [[STORAGE_KEY, raw]]);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}
describe("browser persistence and recovery", () => {
  it("round-trips a complete valid scenario", () => {
    const storage = memory();
    const s = initialState();
    saveState(storage, s);
    expect(readState(storage).state).toEqual(s);
    expect(parseState(serializeState(s))).toEqual(s);
  });
  it("protects incompatible/corrupt original saves", () => {
    for (const raw of ["{", JSON.stringify({ ...initialState(), version: 2 })]) {
      const storage = memory(raw);
      const loaded = readState(storage);
      expect(loaded.blocked).toBe(true);
      expect(loaded.original).toBe(raw);
      expect(storage.getItem(STORAGE_KEY)).toBe(raw);
    }
  });
  it("does not fail startup when storage access is denied", () => {
    expect(readState(null).state.jobs.length).toBeGreaterThan(0);
    expect(
      readState({
        getItem() {
          throw new Error("Denied");
        },
        setItem() {},
      }).blocked,
    ).toBe(true);
  });
  it("reports quota/write failure without altering the original", () => {
    const old = "old";
    const storage = {
      getItem: () => old,
      setItem() {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => saveState(storage, initialState())).toThrow("Wyeksportuj");
    expect(storage.getItem()).toBe(old);
  });
  it("rejects invalid references and oversized files", () => {
    const s = initialState();
    s.saved = [{ candidateId: "missing", jobId: s.jobs[0].id }];
    expect(() => parseState(JSON.stringify(s))).toThrow("Dotychczasowy stan");
    expect(() => parseState(" ".repeat(MAX_IMPORT_BYTES + 1))).toThrow("za duży");
  });
  it("accepts legacy appearance preferences without changing scenario data", () => {
    const state = initialState();
    for (const theme of ["dark", "system", "light"]) {
      expect(parseState(JSON.stringify({ ...state, theme }))).toEqual(state);
    }
  });
  it("rejects oversized exports before replacing the previous save", () => {
    const storage = memory();
    const original = initialState();
    saveState(storage, original);
    const before = storage.getItem(STORAGE_KEY);
    const large = initialState();
    for (let n = 0; n < 180; n++)
      large.jobs.push({
        ...large.jobs[0],
        id: `size-${n}`,
        slug: `size-${n}`,
        description: "ą".repeat(12000),
      });
    expect(() => serializeState(large)).toThrow("limit 2 MB");
    expect(() => saveState(storage, large, before)).toThrow("limit 2 MB");
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(parseState(serializeState(original))).toEqual(original);
  });
  it("uses the same UTF-8 byte boundary for save, export and import", () => {
    const state = initialState();
    const base = serializeState(state);
    // A large synthetic text isolates byte accounting from schema limits.
    const rawSize = new TextEncoder().encode(base).length;
    state.people[0].bio += "x".repeat(MAX_IMPORT_BYTES - rawSize);
    const exact = serializeState(state);
    expect(new TextEncoder().encode(exact).length).toBe(MAX_IMPORT_BYTES);
    state.people[0].bio += "ą";
    expect(() => serializeState(state)).toThrow("limit 2 MB");
    expect(() => parseState(exact + " ")).toThrow("za duży");
  });
  it("protects compact legacy data that cannot fit the canonical export format", () => {
    const state = initialState();
    for (let n = 0; n < 180; n++)
      state.jobs.push({
        ...state.jobs[0],
        id: `compact-${n}`,
        slug: `compact-${n}`,
        description: "x".repeat(9000),
      });
    let remaining = MAX_IMPORT_BYTES - 10 - JSON.stringify(state).length;
    for (const job of state.jobs) {
      const fill = Math.min(remaining, 12000 - job.description.length);
      if (fill > 0) {
        job.description += "x".repeat(fill);
        remaining -= fill;
      }
    }
    expect(remaining).toBe(0);
    const raw = JSON.stringify(state);
    expect(raw.length).toBeLessThan(MAX_IMPORT_BYTES);
    expect(JSON.stringify(state, null, 2).length).toBeGreaterThan(MAX_IMPORT_BYTES);
    const storage = memory(raw);
    expect(readState(storage).blocked).toBe(true);
    expect(readState(storage).original).toBe(raw);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });
  it("refuses stale edits, imports and resets without overwriting the current save", () => {
    const storage = memory();
    const a = initialState();
    const original = saveState(storage, a);
    const b = initialState();
    a.people[0].name = "First tab";
    const updated = saveState(storage, a, original);
    b.people[1].name = "Stale tab";
    expect(() => saveState(storage, b, original)).toThrow(StorageConflictError);
    expect(() => saveState(storage, initialState(), original)).toThrow(StorageConflictError);
    expect(storage.getItem(STORAGE_KEY)).toBe(updated);
  });
});
