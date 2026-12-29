import { diagnosticSummary } from "./diagnostics";

export function SupportInfo() {
  return (
    <section className="prototype-panel prototype-form mt-6" aria-labelledby="help-title">
      <h2 id="help-title">Pomoc podczas ćwiczeń</h2>
      <p>
        Zgłoś problem prowadzącemu ćwiczenie w uzgodnionym kanale kursu. Kontakt do konkretnego
        opiekuna tej demonstracji nie został jeszcze ustalony.
      </p>
      <p>
        Podaj, co próbujesz zrobić, ostatni wykonany krok i nazwę przeglądarki. Możesz dołączyć
        poniższe kody diagnostyczne. Nie wysyłaj prawdziwych CV, treści formularzy ani pełnego
        eksportu scenariusza.
      </p>
      <details>
        <summary>Bezpieczna diagnostyka tej karty</summary>
        <pre className="whitespace-pre-wrap break-words text-sm">{diagnosticSummary()}</pre>
        <p>Kody i czas zdarzeń pozostają w pamięci tej karty; nie są wysyłane do usług.</p>
      </details>
    </section>
  );
}
