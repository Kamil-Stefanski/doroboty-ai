import { describe, expect, it } from "vitest";
import { initialState, stateSchema, transition, type State } from "./model";
import { contributionPackets, contributionTrialSchema, packetFor } from "./contribution";
import { parseState, serializeState } from "./storage";

const start = "2026-12-12T10:00:00.000Z";
function prepared() {
  return transition(
    transition(initialState(), { type: "select_person", id: "employer-brightlabs" }),
    { type: "prepare_contribution" },
  );
}
function trial(state = prepared(), variant: "card" | "sources" = "card", trialId = "trial-1") {
  return transition(
    state,
    {
      type: "start_contribution",
      trialId,
      applicationId: contributionPackets[0].id,
      participantCode: "R01",
      variant,
    },
    start,
  );
}
function answers(state: State) {
  return state.contributionTrials[0].answers.map((answer, index) => ({
    ...answer,
    owner: (["candidate", "team", "unknown"] as const)[index],
    basis: "Podstawa w odpowiedzi lub brak informacji w portfolio.",
  }));
}

describe("source-bound contribution task", () => {
  it("versions new presentations without relabelling saved legacy trials", () => {
    const state = trial();
    expect(state.contributionTrials[0].presentationVersion).toBe("source-context-v2");
    const { presentationVersion: originalVersion, ...legacy } = state.contributionTrials[0];
    expect(originalVersion).toBe("source-context-v2");
    expect(contributionTrialSchema.parse(legacy).presentationVersion).toBe("source-disclosures-v1");
    expect(parseState(serializeState(state)).contributionTrials[0].presentationVersion).toBe(
      "source-context-v2",
    );
  });
  it("adds the scenario once, preserving existing applications and baseline fixtures", () => {
    const initial = initialState();
    const state = prepared();
    expect(state.applications).toHaveLength(initial.applications.length + 2);
    expect(state.applications[0]).toEqual(initial.applications[0]);
    expect(transition(state, { type: "prepare_contribution" })).toEqual(state);
    expect(state.jobs.at(-1)?.publicationStatus).toBe("draft");
    expect(initial.applications).toHaveLength(1);
  });
  it("binds each card to exact submitted materials and checks every source quotation", () => {
    for (const application of prepared().applications.slice(1)) {
      const packet = packetFor(application)!;
      expect(packet).toBeDefined();
      for (const source of packet.sources)
        expect(application[source.field]).toContain(source.quote);
      for (const item of packet.card)
        for (const sourceId of item.sourceIds)
          expect(packet.sources.some((source) => source.id === sourceId)).toBe(true);
      expect(
        packetFor({ ...application, answer: application.answer + " changed" }),
      ).toBeUndefined();
      expect(packetFor({ ...application, cv: "Different submitted CV" })).toBeUndefined();
      expect(packetFor({ ...application, portfolio: "Changed portfolio" })).toBeUndefined();
    }
  });
  it("keeps draft, assignment and original time through export/import and freezes completed answers", () => {
    let state = trial();
    state = transition(
      state,
      { type: "save_contribution", trialId: "trial-1", answers: answers(state), complete: false },
      "2026-12-12T10:01:00.000Z",
    );
    state = parseState(serializeState(state));
    expect(state.contributionTrials[0].startedAt).toBe(start);
    expect(state.contributionTrials[0].variant).toBe("card");
    expect(state.contributionTrials[0].completedAt).toBeUndefined();
    state = transition(
      state,
      { type: "save_contribution", trialId: "trial-1", answers: answers(state), complete: true },
      "2026-12-12T10:02:00.000Z",
    );
    expect(state.contributionTrials[0].completedAt).toBe("2026-12-12T10:02:00.000Z");
    expect(state.applications.at(-1)?.events).toHaveLength(1);
    expect(() =>
      transition(state, {
        type: "save_contribution",
        trialId: "trial-1",
        answers: answers(state),
        complete: true,
      }),
    ).toThrow("edycji");
  });
  it("rejects incomplete, duplicate, foreign and backwards-time answers", () => {
    const state = trial();
    expect(() =>
      transition(state, {
        type: "save_contribution",
        trialId: "trial-1",
        answers: state.contributionTrials[0].answers,
        complete: true,
      }),
    ).toThrow("Oceń");
    const duplicated = answers(state).map((answer) => ({ ...answer, activityId: "evaluation" }));
    expect(() =>
      transition(state, {
        type: "save_contribution",
        trialId: "trial-1",
        answers: duplicated,
        complete: false,
      }),
    ).toThrow();
    expect(() =>
      transition(
        state,
        { type: "save_contribution", trialId: "trial-1", answers: answers(state), complete: true },
        "2026-12-12T09:00:00.000Z",
      ),
    ).toThrow();
    for (const id of ["employer-northstar", "candidate-anna"]) {
      const other = transition(state, { type: "select_person", id });
      expect(() => transition(other, { type: "prepare_contribution" })).toThrow();
      expect(() =>
        transition(other, {
          type: "save_contribution",
          trialId: "trial-1",
          answers: answers(state),
          complete: true,
        }),
      ).toThrow();
    }
  });
  it("keeps one variant per participant and rejects inconsistent imported trials", () => {
    const state = trial();
    expect(() => trial(state, "sources", "trial-2")).toThrow("inny wariant");
    expect(() =>
      stateSchema.parse({
        ...state,
        contributionTrials: [
          state.contributionTrials[0],
          { ...state.contributionTrials[0], id: "trial-2", variant: "sources" },
        ],
      }),
    ).toThrow();
    expect(() =>
      stateSchema.parse({
        ...state,
        contributionTrials: [{ ...state.contributionTrials[0], employerId: "employer-northstar" }],
      }),
    ).toThrow();
  });
  it("accepts legacy version-1 saves without trials and blocks cards for edited packets", () => {
    const legacy = { ...initialState() } as Partial<State>;
    delete legacy.contributionTrials;
    expect(stateSchema.parse(legacy).contributionTrials).toEqual([]);
    const state = prepared();
    state.applications[1].answer += " Additional imported content.";
    expect(() => trial(state)).toThrow("oryginalnych");
    expect(() => transition(state, { type: "prepare_contribution" })).toThrow("zmienione");
  });
});
