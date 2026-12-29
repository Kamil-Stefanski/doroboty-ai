import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { recordDiagnostic } from "./diagnostics";
import { downloadText } from "./download";
import { STORAGE_KEY } from "./storage";
import { SupportInfo } from "./support";

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean; message: string }
> {
  state = { failed: false, message: "" };
  focusTitle = (node: HTMLHeadingElement | null) => node?.focus();
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    recordDiagnostic("render-failed");
    this.setState({ message: "Kod zdarzenia: render-failed." });
  }
  downloadRecovery = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        this.setState({ message: "Brak zapisanego scenariusza w tej przeglądarce." });
        return;
      }
      downloadText("doroboty-zapis-do-odzyskania.txt", raw, "text/plain");
      this.setState({
        message:
          "Pobrano surowy zapis. Plik może wymagać naprawy przed importem; przechowaj go lokalnie.",
      });
    } catch {
      this.setState({
        message:
          "Przeglądarka nie udostępnia zapisu. Nie resetuj danych; zgłoś problem prowadzącemu.",
      });
    }
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="prototype-section mx-auto px-5" aria-labelledby="recovery-title">
        <section className="prototype-panel prototype-form">
          <h1 id="recovery-title" className="outline-none" tabIndex={-1} ref={this.focusTitle}>
            Nie udało się wyświetlić ekranu
          </h1>
          <p>
            Zapis w przeglądarce pozostaje bez zmian. Najpierw zachowaj jego kopię. Niewysłany tekst
            może wymagać ponownego wpisania.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="max-w-full whitespace-normal"
              onClick={this.downloadRecovery}
              variant="outline"
            >
              Pobierz zapis do odzyskania
            </Button>
            <Button
              className="max-w-full whitespace-normal"
              onClick={() => window.location.reload()}
            >
              Spróbuj ponownie
            </Button>
            <Button
              className="max-w-full whitespace-normal"
              variant="outline"
              render={<a href="#/app/settings" />}
              onClick={(event) => {
                event.preventDefault();
                window.location.hash = "/app/settings";
                window.location.reload();
              }}
            >
              Otwórz ustawienia danych
            </Button>
          </div>
          {this.state.message && <p role="status">{this.state.message}</p>}
        </section>
        <SupportInfo />
      </main>
    );
  }
}
