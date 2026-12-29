import { z } from "zod";

export const CONTRIBUTION_COMPANY_ID = "10000000-0000-4000-8000-000000000001";
export const CONTRIBUTION_JOB_ID = "x06-search-engineer";
export const contributionRole = {
  title: "AI Engineer — wyszukiwarka dokumentów",
  task: "Utrzymanie wyszukiwarki dokumentów: przygotowanie zestawu pytań kontrolnych, porównanie jakości wyszukiwania i diagnozowanie błędów po zmianie pipeline’u. Ważne jest rozróżnienie własnej pracy przy ewaluacji od integracji wykonanych przez zespół.",
};
export const ownershipOptions = [
  { value: "candidate", label: "Kandydat / kandydatka" },
  { value: "team", label: "Inna osoba / zespół" },
  { value: "unknown", label: "Nie da się ustalić" },
] as const;
export const variantLabels = { card: "Z kartą wkładu", sources: "Same materiały" } as const;
const identifier = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);
export const attributionSchema = z.object({
  activityId: identifier,
  owner: z.enum(["", "candidate", "team", "unknown"]),
  basis: z.string().trim().max(2000),
});
export const contributionTrialSchema = z.object({
  id: identifier,
  applicationId: identifier,
  employerId: identifier,
  participantCode: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/),
  variant: z.enum(["card", "sources"]),
  presentationVersion: z
    .enum(["source-disclosures-v1", "source-context-v2"])
    .default("source-disclosures-v1"),
  startedAt: z.iso.datetime(),
  completedAt: z.iso.datetime().optional(),
  answers: z.array(attributionSchema).max(10),
});
export type Attribution = z.infer<typeof attributionSchema>;
export type ContributionTrial = z.infer<typeof contributionTrialSchema>;
type Source = { id: string; label: string; field: "answer" | "cv" | "portfolio"; quote: string };
type CardItem = { label: string; text: string; sourceIds: string[] };
type Packet = {
  id: string;
  candidateId: string;
  name: string;
  answer: string;
  cv: string;
  portfolio: string;
  sources: Source[];
  card: CardItem[];
  activities: { id: string; text: string }[];
};
export type ContributionPacket = Packet;
export type ContributionSource = Source;

// Synthetic, manually curated packets. The scoring key belongs in the moderator guide, not runtime.
export const contributionPackets: Packet[] = [
  {
    id: "x06-application-lena",
    candidateId: "x06-candidate-lena",
    name: "Lena Mazur",
    answer:
      "W projekcie wyszukiwarki dokumentów samodzielnie przygotowałam zestaw 60 pytań kontrolnych i porównałam wyniki dwóch wersji wyszukiwania. Integrację API i indeksowanie dokumentów wykonał Piotr, inżynier z mojego zespołu. Po analizie błędów zaproponowałam zmianę podziału dokumentów na fragmenty. Nie mam danych o czasie pracy użytkowników po wdrożeniu.",
    cv: "Lena Mazur — inżynierka AI. Przykładowe CV.\n2024–2026: ewaluacja systemów wyszukiwania dokumentów, przygotowywanie zestawów kontrolnych i analiza błędów. Praca w trzyosobowym zespole produktowym.\nOpis doświadczenia jest deklaracją kandydatki.",
    portfolio:
      "Fragment portfolio — wyszukiwarka dokumentów.\nZestaw kontrolny: 60 pytań, te same dokumenty dla obu wersji. Trafne wskazanie dokumentu w pierwszych trzech wynikach: 38/60 przed zmianą i 48/60 po zmianie podziału tekstu. To wynik na zestawie kontrolnym; nie mierzy czasu pracy użytkowników. Nie opisano, kto zatwierdził wdrożenie produkcyjne.",
    sources: [
      {
        id: "lena-evaluation",
        label: "Odpowiedź",
        field: "answer",
        quote:
          "samodzielnie przygotowałam zestaw 60 pytań kontrolnych i porównałam wyniki dwóch wersji wyszukiwania",
      },
      {
        id: "lena-api",
        label: "Odpowiedź",
        field: "answer",
        quote: "Integrację API i indeksowanie dokumentów wykonał Piotr, inżynier z mojego zespołu.",
      },
      {
        id: "lena-result",
        label: "Portfolio",
        field: "portfolio",
        quote:
          "Trafne wskazanie dokumentu w pierwszych trzech wynikach: 38/60 przed zmianą i 48/60 po zmianie podziału tekstu.",
      },
      {
        id: "lena-gap",
        label: "Portfolio",
        field: "portfolio",
        quote: "Nie opisano, kto zatwierdził wdrożenie produkcyjne.",
      },
    ],
    card: [
      {
        label: "Własny wkład",
        text: "Kandydatka deklaruje przygotowanie zestawu kontrolnego i porównanie jakości dwóch wersji wyszukiwania. To zakres związany z ewaluacją wymaganą w roli.",
        sourceIds: ["lena-evaluation"],
      },
      {
        label: "Praca zespołu",
        text: "Integrację API i indeksowanie przypisano Piotrowi; nie należy dopisywać ich do samodzielnej pracy kandydatki.",
        sourceIds: ["lena-api"],
      },
      {
        label: "Rezultat i jego granice",
        text: "Portfolio podaje zmianę 38/60 → 48/60 na zestawie kontrolnym. Ten wynik nie jest pomiarem korzyści w codziennej pracy użytkowników.",
        sourceIds: ["lena-result"],
      },
      {
        label: "Nie da się ustalić",
        text: "Nie wiadomo, kto zatwierdził wdrożenie produkcyjne. Materiał nie pozwala przypisać tej decyzji kandydatce.",
        sourceIds: ["lena-gap"],
      },
    ],
    activities: [
      {
        id: "evaluation",
        text: "Przygotowanie zestawu kontrolnego i porównanie jakości wyszukiwania",
      },
      { id: "api", text: "Integracja API i indeksowanie dokumentów" },
      { id: "release", text: "Zatwierdzenie wdrożenia produkcyjnego" },
    ],
  },
  {
    id: "x06-application-adam",
    candidateId: "x06-candidate-adam",
    name: "Adam Lis",
    answer:
      "W trzyosobowym zespole zbudowaliśmy wyszukiwarkę dokumentów. Samodzielnie nagrałem demo i przygotowałem instrukcję uruchomienia. Integrację z repozytorium dokumentów wykonała Julia. Wspólnie sprawdziliśmy jakość odpowiedzi; w tym opisie nie rozdzielam, kto przygotował pytania kontrolne i kto porównywał wyniki.",
    cv: "Adam Lis — developer. Przykładowe CV.\n2023–2026: udział w budowie narzędzi do wyszukiwania dokumentów i prezentowanie prototypów zespołom operacyjnym.\nZakres poszczególnych prac opisano w odpowiedzi i portfolio; samo uczestnictwo w projekcie nie określa autorstwa.",
    portfolio:
      "Fragment portfolio — wyszukiwarka dokumentów.\nDemo pokazuje pięć pytań i odpowiedzi na przykładowych dokumentach. Nie ma porównania wersji, zestawu kontrolnego ani wyników pomiaru jakości. Nie podano, czy rozwiązanie było używane po prezentacji. Autor nagrania: Adam Lis. Integracja repozytorium: Julia.",
    sources: [
      {
        id: "adam-demo",
        label: "Odpowiedź",
        field: "answer",
        quote: "Samodzielnie nagrałem demo i przygotowałem instrukcję uruchomienia.",
      },
      {
        id: "adam-integration",
        label: "Odpowiedź",
        field: "answer",
        quote: "Integrację z repozytorium dokumentów wykonała Julia.",
      },
      {
        id: "adam-evaluation",
        label: "Odpowiedź",
        field: "answer",
        quote:
          "Wspólnie sprawdziliśmy jakość odpowiedzi; w tym opisie nie rozdzielam, kto przygotował pytania kontrolne i kto porównywał wyniki.",
      },
      {
        id: "adam-gap",
        label: "Portfolio",
        field: "portfolio",
        quote: "Nie ma porównania wersji, zestawu kontrolnego ani wyników pomiaru jakości.",
      },
    ],
    card: [
      {
        label: "Własny wkład",
        text: "Kandydat deklaruje nagranie dema i przygotowanie instrukcji. Te działania nie opisują jeszcze samodzielnej ewaluacji wyszukiwania potrzebnej w roli.",
        sourceIds: ["adam-demo"],
      },
      {
        label: "Praca zespołu",
        text: "Integrację repozytorium przypisano Julii. Opis „zbudowaliśmy” nie określa samodzielnego zakresu kandydata.",
        sourceIds: ["adam-integration"],
      },
      {
        label: "Rezultat i jego granice",
        text: "Jest demo pięciu pytań. Brakuje danych pozwalających porównać jakość wersji albo potwierdzić późniejsze użycie.",
        sourceIds: ["adam-gap"],
      },
      {
        label: "Nie da się ustalić",
        text: "Nie można przypisać kandydatowi przygotowania pytań i porównania wyników: opis mówi o wspólnej pracy, bez podziału autorstwa.",
        sourceIds: ["adam-evaluation"],
      },
    ],
    activities: [
      { id: "demo", text: "Nagranie dema i przygotowanie instrukcji uruchomienia" },
      { id: "integration", text: "Integracja z repozytorium dokumentów" },
      {
        id: "evaluation",
        text: "Samodzielne przygotowanie pytań kontrolnych i porównanie wyników",
      },
    ],
  },
];

type SubmittedPacket = {
  id: string;
  candidateId: string;
  candidateName: string;
  companyId: string;
  jobId: string;
  jobTitle: string;
  answer: string;
  cv: string;
  portfolio?: string;
};
export function packetFor(application: SubmittedPacket) {
  return contributionPackets.find(
    (packet) =>
      packet.id === application.id &&
      packet.candidateId === application.candidateId &&
      packet.name === application.candidateName &&
      application.companyId === CONTRIBUTION_COMPANY_ID &&
      application.jobId === CONTRIBUTION_JOB_ID &&
      application.jobTitle === contributionRole.title &&
      packet.answer === application.answer &&
      packet.cv === application.cv &&
      packet.portfolio === application.portfolio,
  );
}
export function validTrialAnswers(trial: ContributionTrial, complete = !!trial.completedAt) {
  const packet = contributionPackets.find((item) => item.id === trial.applicationId);
  if (!packet || trial.answers.length !== packet.activities.length) return false;
  if (new Set(trial.answers.map((item) => item.activityId)).size !== trial.answers.length)
    return false;
  return trial.answers.every(
    (answer) =>
      packet.activities.some((activity) => activity.id === answer.activityId) &&
      (!complete || (answer.owner !== "" && answer.basis.trim().length >= 10)),
  );
}
