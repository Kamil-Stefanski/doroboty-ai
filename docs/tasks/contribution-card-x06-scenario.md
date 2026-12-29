# X06 moderator scenario and scoring key

This is an implementation exercise using synthetic packets. A coding-agent walkthrough must be labelled technical rehearsal, not participant evidence. Keep this guide outside the participant runtime and do not reveal its key during a session.

## Setup and task

1. Open `http://127.0.0.1:3001/#/app/badanie-wkladu` as Karolina Wiśniewska (BrightLabs). The employer candidate list also links to this page.
2. Choose **Przygotuj przykładowe zgłoszenia**. This adds a separate draft Build job, Lena Mazur and Adam Lis, preserving existing records. Repeating preparation does not replace their materials or any completed review.
3. Assign one variant per participant before the session, randomly where possible and considering technical experience. Use a pseudonymous code such as R01; technical rehearsals use PROBA. Use the same code and variant for both packets. The domain rejects switching that code to the other variant. Do not compare the same person's second exposure against their first exposure.
4. Tell the participant: “You are reviewing applications for maintenance and evaluation of a document search system. Read the role and the submitted answer, CV and portfolio. Attribute each activity to the candidate, somebody else, or information that cannot be established. Explain the basis from the available material.” Do not teach the card's interpretation or give the answer key.
5. Open **Oceń zgłoszenie · Lena Mazur**, then Adam Lis in the same assigned variant. Source-only has no mounted contribution card. The role, sources, activities and attribution form are identical across variants. Scenario Match Score and normal stage actions are omitted in both trial variants to avoid a competing assessment cue.
6. The participant sees source quotations directly in the card and can open the complete source with the cited fragment highlighted, without switching material tabs. The reader is beside the sheet at >=1200px and in a focused dialog at narrower widths. Draft saving and reload remain available. Unsaved form edits survive tab changes, but require explicit draft saving before leaving/reloading. Validation explains missing attribution/reason without clearing work. Finish with **Zakończ ocenę**. Completed answers are immutable; starting a later technical attempt creates a separate record.
7. Return to the scenario and download **Pobierz zapisane oceny**. Full scenario backup/recovery still uses the existing settings export/import/reset. Exports contain all recorded trial answers, including rehearsal codes; exclude rehearsals from research analysis.

Timing is wall-clock time from the explicit trial start to final save, including navigation, pauses and reloads. Draft saves do not restart it. Record interruptions separately; the prototype does not infer active reading time. The browser contains the scenario, not a shared server database.

## Key (manual review, not shipped in the runtime)

| Packet / activity                                   | Attribution       | Required basis                                                                                                                                                       |
| --------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lena / evaluation                                   | Candidate         | Answer explicitly says she independently prepared 60 control questions and compared two search versions.                                                             |
| Lena / API and indexing                             | Other person/team | Answer names Piotr as the author.                                                                                                                                    |
| Lena / production approval                          | Cannot establish  | Portfolio explicitly lacks the identity of the production approver.                                                                                                  |
| Adam / demo and instructions                        | Candidate         | Answer explicitly assigns both activities to himself.                                                                                                                |
| Adam / repository integration                       | Other person/team | Answer names Julia.                                                                                                                                                  |
| Adam / independent control questions and comparison | Cannot establish  | The answer describes joint evaluation without allocation; portfolio lacks the comparison/control set. Joint participation does not establish independent authorship. |

Prepare an independent domain-expert check of this key before real sessions. Score each attribution as supported only when both ownership and explanation agree with the source. Preserve ambiguous reviewer judgements for adjudication. An “unknown” response is appropriate when the source lacks attribution. Do not infer that missing evidence proves missing ability.

## Analysis and decision

Compare per-recruiter supported attribution proportions, unsupported attributions and elapsed time across assigned groups. Keep presentation revisions separate: new trials record source-context-v2; legacy exports default to source-disclosures-v1. Do not pool their measurements as identical exposure. Multiple activity answers from one recruiter are not independent participants. Maintain packet/order and experience context. The directional X06 criterion remains: better attribution with acceptable time, or similar attribution accuracy with clearly lower time. No numeric success threshold or sample size was established. Fix the source/unknown presentation if speed comes at the cost of unsupported ownership.

## Intended AI preparation

Current cards are manually curated and source-bound. The intended product will use **AI responses to prepare a structured card draft** from submitted materials. It must retain source references and unknowns, then allow the candidate to inspect, edit and explicitly approve what is shared. Do not insert a key into the frontend or represent the present fixed cards as live generation. AI quality, candidate review (X07), hiring outcomes and repeat purchase are separate tests. No external AI requests are made by this implementation.

## Execution evidence

See `contribution-card-x06.md` for checks actually executed in this implementation session. The UI and automated checks are not evidence that recruiters perform better with the card.
