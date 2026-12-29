import { useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApplicationRecord } from "./application-record";
import { nextStages, stageLabels, type Application } from "./model";
import { usePrototype } from "./store";
import { packetFor } from "./contribution";
import { ContributionCard, ContributionContext, ContributionReview } from "./contribution-view";
import { Empty } from "./shell";
import { useContributionSources } from "./contribution-sources";

export function RecruitingApplication({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef(false);
  const company = state.companies.find((item) => item.id === application.companyId);
  const availableStages = nextStages[application.stage];
  const [params] = useSearchParams();
  const trialId = params.get("proba");
  const trial = state.contributionTrials.find(
    (item) =>
      item.id === trialId &&
      item.applicationId === application.id &&
      item.employerId === state.activePersonId,
  );
  const packet = packetFor(application);
  const sources = useContributionSources(
    trial?.variant === "card" ? packet : undefined,
    trial?.id,
    statusRef,
  );

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      statusRef.current?.focus();
      pendingFocus.current = false;
    }
  }, [application.stage]);

  if (trialId && (!trial || !packet))
    return (
      <Empty>
        <h1>Ocena nie jest dostępna</h1>
        <p className="my-5">
          Sprawdź wybraną osobę i materiały scenariusza. Karta nie może objaśniać zmienionych
          źródeł.
        </p>
        <Link className="underline" to="/app/badanie-wkladu">
          Wróć do scenariusza
        </Link>
      </Empty>
    );

  return (
    <>
      <ApplicationRecord
        key={trial?.id ?? application.id}
        application={application}
        companyName={company?.name ?? ""}
        audience="employer"
        history={application.events}
        statusRef={statusRef}
        context={
          trial ? (
            <ContributionContext />
          ) : packet ? (
            <p className="mt-6">
              <Link className="underline" to="/app/badanie-wkladu">
                Rozpocznij ocenę wkładu w scenariuszu
              </Link>
            </p>
          ) : undefined
        }
        showScore={!trial}
        sourcePanel={sources.panel}
        leadingSections={
          trial?.variant === "card" && packet
            ? [
                {
                  value: "contribution",
                  label: "Karta wkładu",
                  content: <ContributionCard packet={packet} onOpenSource={sources.open} />,
                },
              ]
            : []
        }
        footer={
          trial ? (
            <p className="record-caption">
              Fikcyjny scenariusz. Ocena wkładu nie zmienia etapu rekrutacji.
            </p>
          ) : availableStages.length > 0 ? (
            <>
              <p className="record-caption">Notatka zapisze się w historii po zmianie etapu.</p>
              <div className="record-actions">
                {availableStages.map((stage) => (
                  <Button
                    key={stage}
                    variant={stage === "rejected" ? "outline" : "default"}
                    onClick={() => {
                      if (run({ type: "stage", applicationId: application.id, stage, note })) {
                        setNote("");
                        setAnnouncement(`Zapisano etap: ${stageLabels[stage]}.`);
                        pendingFocus.current = true;
                      }
                    }}
                  >
                    {stageLabels[stage]}
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <p className="record-caption">
              {stageLabels[application.stage]}. Brak kolejnych działań w tym procesie.
            </p>
          )
        }
      >
        {trial && packet ? (
          <ContributionReview key={trial.id} trial={trial} packet={packet} />
        ) : availableStages.length > 0 ? (
          <>
            <h3>
              <label htmlFor="recruiting-note">Notatka rekrutacyjna</label>
            </h3>
            <p className="record-caption" id="recruiting-note-hint">
              Widoczna tylko pracodawcy w tym scenariuszu.
            </p>
            <Textarea
              id="recruiting-note"
              aria-label="Notatka rekrutacyjna (widoczna pracodawcy)"
              aria-describedby="recruiting-note-hint"
              maxLength={12000}
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Co warto sprawdzić w rozmowie?"
            />
          </>
        ) : null}
      </ApplicationRecord>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
