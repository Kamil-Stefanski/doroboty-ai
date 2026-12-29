# Production readiness audit

## Intent

Audit the current working tree for release preparation, using the production-readiness skill. Preserve existing work and do not change application code, dependencies, configuration, or deployment state. The repository currently defines a synthetic-data teaching prototype; a real recruitment service requires a separately agreed scope.

## Acceptance criteria

- Inspect project boundaries, implementation, delivery scripts, persistence, and existing tests.
- Execute understood local checks and report their actual outcomes, including failures and unavailable evidence.
- Create the Polish offline checklist at `docs/production-readiness.html` with source/environment identities, all baseline checks, justified exclusions, and separate preparation, deployment, and observation stages.
- Review the generated report and record preview limitations if any.
- Present a concrete repair package and wait for user approval before implementing it.

## Behavior register

FEATURES.md was reviewed. This audit changes no application behavior and requires no register update. Existing modifications to that file belong to prior work.
