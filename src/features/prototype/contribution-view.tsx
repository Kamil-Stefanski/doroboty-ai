import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormSelect } from "@/components/ui/form-select";
import { Textarea } from "@/components/ui/textarea";
import { BackLink } from "@/components/back-link";
import { currentPerson } from "./model";
import { usePrototype } from "./store";
import { PageTitle, Empty } from "./shell";
import { downloadText } from "./settings";
import { SourceEvidence, type OpenContributionSource } from "./contribution-sources";
import {
  CONTRIBUTION_COMPANY_ID,
  contributionPackets,
  contributionRole,
  ownershipOptions,
  packetFor,
  variantLabels,
  validTrialAnswers,
  type ContributionTrial,
} from "./contribution";

type Packet = NonNullable<ReturnType<typeof packetFor>>;

export function ContributionCard({
  packet,
  onOpenSource,
}: {
  packet: Packet;
  onOpenSource: OpenContributionSource;
}) {
  return (
    <div className="contribution-card">
      <span className="contribution-eyebrow">Projekt · wyszukiwarka dokumentów</span>
      <h3>Karta własnego wkładu</h3>
      <p className="record-caption">
        Uporządkowany opis zgłoszenia. Twierdzenia pozostają deklaracjami; sprawdź ich źródła.
      </p>
      <dl className="contribution-facts">
        {packet.card.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>
              <p>{item.text}</p>
              {item.sourceIds.map((id) => {
                const source = packet.sources.find((entry) => entry.id === id)!;
                return (
                  <SourceEvidence
                    source={source}
                    claim={item.label}
                    onOpen={onOpenSource}
                    key={id}
                  />
                );
              })}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ContributionContext() {
  return (
    <section className="contribution-context" aria-labelledby="contribution-role-heading">
      <span className="contribution-eyebrow">Zadanie w roli · Build</span>
      <h2 id="contribution-role-heading">Czego potrzebujemy w tej pracy?</h2>
      <p>{contributionRole.task}</p>
    </section>
  );
}

export function ContributionSetup() {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const [participantCode, setParticipantCode] = useState("PROBA-01");
  const [variant, setVariant] = useState<"card" | "sources">("card");
  const [error, setError] = useState("");
  const ready = contributionPackets.every((packet) =>
    state.applications.some((app) => app.id === packet.id && packetFor(app)),
  );
  if (person.companyId !== CONTRIBUTION_COMPANY_ID)
    return (
      <Empty>
        <h1>Scenariusz BrightLabs</h1>
        <p className="my-5">
          Wybierz Karolinę Wiśniewską, aby przejrzeć przykładowe zgłoszenia do tej firmy.
        </p>
        <Link
          className={buttonVariants({ variant: "outline" })}
          to="/auth/sign-in?audience=employer"
        >
          Wybierz rekruterkę
        </Link>
      </Empty>
    );
  const trials = state.contributionTrials.filter((trial) => trial.employerId === person.id);
  function start(applicationId: string) {
    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(participantCode)) {
      setError(
        "Wpisz identyfikator z 1–40 liter, cyfr, myślników lub podkreśleń, bez danych osobowych.",
      );
      return;
    }
    setError("");
    const trialId = crypto.randomUUID();
    if (run({ type: "start_contribution", trialId, applicationId, participantCode, variant }))
      navigate(`/app/kandydaci/${applicationId}?proba=${trialId}`);
  }
  return (
    <section className="contribution-setup">
      <BackLink to="/app/kandydaci">Kandydaci</BackLink>
      <PageTitle>Sprawdź kartę wkładu</PageTitle>
      <p className="contribution-lead">
        Czy łatwiej rozpoznać własną pracę kandydata, gdy informacje z jego zgłoszenia są
        uporządkowane w jednej karcie?
      </p>
      <div className="prototype-panel contribution-brief">
        <span className="contribution-eyebrow">Przykładowa rekrutacja · BrightLabs</span>
        <h2>{contributionRole.title}</h2>
        <p>{contributionRole.task}</p>
        <p className="record-caption">
          Dwa fikcyjne zgłoszenia. Twoim zadaniem jest przypisać działania i wskazać podstawę w
          materiałach. To ćwiczenie oceny informacji, bez rzeczywistej decyzji o zatrudnieniu.
        </p>
        {!ready && (
          <Button onClick={() => run({ type: "prepare_contribution" })}>
            Przygotuj przykładowe zgłoszenia <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {!ready && (
          <p className="record-caption">
            Dodamy osobną ofertę roboczą i zgłoszenia. Dotychczasowe dane pozostaną zachowane.
          </p>
        )}
      </div>
      {ready && (
        <>
          <section
            className="prototype-panel contribution-brief"
            aria-labelledby="trial-setup-heading"
          >
            <h2 id="trial-setup-heading">Ustaw próbę</h2>
            <p>
              Do badania wybierz jeden wariant na osobę. Obie grupy otrzymują te same źródła i
              zadania. Wariant z kartą ma dodatkowo uporządkowany opis.
            </p>
            <div className="contribution-settings">
              <label className="field" htmlFor="participant-code">
                <span>Identyfikator uczestnika</span>
                <Input
                  id="participant-code"
                  value={participantCode}
                  maxLength={40}
                  onChange={(event) => setParticipantCode(event.target.value)}
                  aria-describedby="participant-code-hint"
                />
              </label>
              <label className="field" htmlFor="trial-variant">
                <span>Wariant</span>
                <FormSelect
                  id="trial-variant"
                  value={variant}
                  onValueChange={(value) => setVariant(value as "card" | "sources")}
                  options={Object.entries(variantLabels).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                />
              </label>
            </div>
            <p className="record-caption" id="participant-code-hint">
              Użyj kodu, np. R01. Bez nazwiska ani adresu e-mail. Próby techniczne oznacz prefiksem
              PROBA.
            </p>
            {error && (
              <p role="alert" className="prototype-error">
                {error}
              </p>
            )}
          </section>
          <div className="contribution-packets">
            {contributionPackets.map((packet, index) => (
              <article className="prototype-panel contribution-brief" key={packet.id}>
                <span className="contribution-eyebrow">Zgłoszenie {index + 1} z 2</span>
                <h2>{packet.name}</h2>
                <p>Odpowiedź, CV i fragment portfolio do tej samej roli.</p>
                <Button onClick={() => start(packet.id)}>
                  Oceń zgłoszenie · {packet.name}
                  <ArrowRight aria-hidden="true" />
                </Button>
              </article>
            ))}
          </div>
        </>
      )}
      {trials.length > 0 && (
        <section
          className="prototype-panel contribution-brief"
          aria-labelledby="saved-trials-heading"
        >
          <h2 id="saved-trials-heading">Zapisane próby</h2>
          <ul className="contribution-trials">
            {trials.map((trial) => (
              <li key={trial.id}>
                <Link to={`/app/kandydaci/${trial.applicationId}?proba=${trial.id}`}>
                  {trial.participantCode} ·{" "}
                  {contributionPackets.find((packet) => packet.id === trial.applicationId)?.name} ·{" "}
                  {variantLabels[trial.variant]}
                </Link>
                <span className="record-caption">
                  {trial.completedAt ? "Ocena zakończona" : "W toku — wznów"}
                </span>
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            onClick={() =>
              downloadText(
                "oceny-wkladu.json",
                JSON.stringify({ version: 1, experiment: "X06", trials }, null, 2),
              )
            }
          >
            Pobierz zapisane oceny
          </Button>
          <p className="record-caption">
            Plik zawiera odpowiedzi, wariant i czas próby. Oznaczenie PROBA odróżnia ćwiczenie od
            sesji z uczestnikiem.
          </p>
        </section>
      )}
    </section>
  );
}

export function ContributionReview({
  trial,
  packet,
}: {
  trial: ContributionTrial;
  packet: Packet;
}) {
  const { run } = usePrototype();
  const [answers, setAnswers] = useState(trial.answers);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);
  useLayoutEffect(() => {
    if (pendingFocus.current && trial.completedAt) {
      heading.current?.focus();
      pendingFocus.current = false;
    }
  }, [trial.completedAt]);
  function save(complete: boolean) {
    if (complete && !validTrialAnswers({ ...trial, answers }, true)) {
      setError(
        "Oceń każde działanie i podaj podstawę (minimum 10 znaków). Wskaż fragment lub opisz, czego brakuje.",
      );
      heading.current?.focus();
      return;
    }
    if (run({ type: "save_contribution", trialId: trial.id, answers, complete })) {
      setError("");
      setMessage(
        complete
          ? "Ocena zakończona. Odpowiedzi i czas zostały zachowane w tej przeglądarce."
          : "Szkic oceny zapisany w tej przeglądarce.",
      );
      pendingFocus.current = complete;
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    save(true);
  }
  const seconds = trial.completedAt
    ? Math.round((Date.parse(trial.completedAt) - Date.parse(trial.startedAt)) / 1000)
    : null;
  return (
    <form className="contribution-review" noValidate onSubmit={submit}>
      <span className="contribution-eyebrow">Twoja ocena · {trial.participantCode}</span>
      <h3 tabIndex={-1} ref={heading}>
        {trial.completedAt ? "Ocena zakończona" : "Kto wykonał te działania?"}
      </h3>
      <p className="record-caption">
        Przypisz każde działanie na podstawie materiałów. „Nie da się ustalić” jest poprawną
        możliwością, gdy brakuje informacji. Podaj podstawę swojej oceny.
      </p>
      {packet.activities.map((activity, index) => {
        const answer = answers.find((item) => item.activityId === activity.id)!;
        const id = `attribution-${activity.id}`;
        return (
          <fieldset className="contribution-assignment" key={activity.id}>
            <legend>
              {index + 1}. {activity.text}
            </legend>
            <label className="field" htmlFor={id}>
              <span>Komu przypisujesz działanie?</span>
              <FormSelect
                id={id}
                ariaLabel={`Przypisanie: ${activity.text}`}
                value={answer.owner}
                disabled={!!trial.completedAt}
                options={[...ownershipOptions]}
                onValueChange={(owner) =>
                  setAnswers((current) =>
                    current.map((item) =>
                      item.activityId === activity.id
                        ? { ...item, owner: owner as typeof answer.owner }
                        : item,
                    ),
                  )
                }
              />
            </label>
            <label className="field" htmlFor={`${id}-basis`}>
              <span>Na jakiej podstawie?</span>
              <Textarea
                id={`${id}-basis`}
                aria-label={`Podstawa: ${activity.text}`}
                value={answer.basis}
                disabled={!!trial.completedAt}
                maxLength={2000}
                rows={3}
                onChange={(event) =>
                  setAnswers((current) =>
                    current.map((item) =>
                      item.activityId === activity.id
                        ? { ...item, basis: event.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Wskaż fragment odpowiedzi, CV lub portfolio albo opisz brak informacji."
              />
            </label>
          </fieldset>
        );
      })}
      {error && (
        <p role="alert" className="prototype-error">
          {error}
        </p>
      )}
      <p role="status" className="record-caption">
        {message}
      </p>
      {trial.completedAt ? (
        <>
          <p className="record-caption">
            Czas od rozpoczęcia do zakończenia: {seconds} s. Obejmuje przerwy i odświeżenia strony.
            Zakończona ocena pozostaje bez zmian.
          </p>
          <Link to="/app/badanie-wkladu" className={buttonVariants({ variant: "outline" })}>
            Wróć do scenariusza
          </Link>
        </>
      ) : (
        <>
          <div className="record-actions">
            <Button type="submit">Zakończ ocenę</Button>
            <Button type="button" variant="outline" onClick={() => save(false)}>
              Zapisz szkic oceny
            </Button>
          </div>
          <p className="record-caption">
            Przed opuszczeniem strony zapisz szkic. Zmiana zakładki nie usuwa wpisanych odpowiedzi.
            Czas próby liczymy od jej rozpoczęcia.
          </p>
        </>
      )}
    </form>
  );
}
