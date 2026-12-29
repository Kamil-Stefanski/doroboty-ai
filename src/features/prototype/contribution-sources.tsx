import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { X, ArrowUpRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { ContributionPacket, ContributionSource } from "./contribution";

const compactQuery = "(max-width: 1199px)";
function subscribe(notify: () => void) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
export const sourceActionLabels = {
  answer: "Otwórz pełną odpowiedź",
  cv: "Otwórz pełne CV",
  portfolio: "Otwórz całe portfolio",
};
export type OpenContributionSource = (sourceId: string, trigger: HTMLElement) => void;

export function SourceEvidence({
  source,
  claim,
  onOpen,
}: {
  source: ContributionSource;
  claim: string;
  onOpen: OpenContributionSource;
}) {
  return (
    <figure className="contribution-evidence">
      <figcaption>
        <FileText size={16} aria-hidden="true" />
        Źródło · {source.label}
      </figcaption>
      <blockquote>{source.quote}</blockquote>
      <Button
        type="button"
        variant="outline"
        className="contribution-source-action"
        aria-label={`${sourceActionLabels[source.field]} — ${claim}`}
        onClick={(event) => onOpen(source.id, event.currentTarget)}
      >
        {sourceActionLabels[source.field]}
        <ArrowUpRight size={16} aria-hidden="true" />
      </Button>
    </figure>
  );
}

function SourceReader({
  packet,
  source,
  returnFocus,
  onClose,
}: {
  packet: ContributionPacket;
  source: ContributionSource;
  returnFocus: () => HTMLElement | null;
  onClose: () => void;
}) {
  const compact = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(compactQuery).matches,
    () => true,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const highlight = useRef<HTMLElement>(null);
  const headingId = useId();
  const claim = packet.card.find((item) => item.sourceIds.includes(source.id));
  const fullText = packet[source.field];
  const index = fullText.indexOf(source.quote);

  useLayoutEffect(() => {
    if (!compact) heading.current?.focus({ preventScroll: true });
    // Scroll only this reading region; retain the page/card position.
    if (body.current && highlight.current) {
      body.current.scrollTop +=
        highlight.current.getBoundingClientRect().top -
        body.current.getBoundingClientRect().top -
        90;
    }
  }, [compact, source.id]);

  const title = `Źródło: ${source.label}`;
  const content = (
    <>
      <header className="contribution-reader-header">
        <div>
          <span className="contribution-eyebrow">{packet.name} · przesłane materiały</span>
          {compact ? (
            <DialogTitle ref={heading} tabIndex={-1}>
              {title}
            </DialogTitle>
          ) : (
            <h2 id={headingId} ref={heading} tabIndex={-1}>
              {title}
            </h2>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Zamknij źródło"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </Button>
      </header>
      <div
        className="contribution-reader-scroll"
        ref={body}
        tabIndex={0}
        aria-label="Pełna treść źródła"
      >
        <div className="contribution-reader-claim">
          <span className="contribution-eyebrow">Sprawdzasz · {claim?.label}</span>
          <p>{claim?.text}</p>
        </div>
        {compact ? (
          <DialogDescription>
            Pełna treść. Różowe wyróżnienie wskazuje cytat użyty w karcie.
          </DialogDescription>
        ) : (
          <p className="record-caption">
            Pełna treść. Różowe wyróżnienie wskazuje cytat użyty w karcie.
          </p>
        )}
        <p className="contribution-reader-text">
          {index >= 0 ? (
            <>
              {fullText.slice(0, index)}
              <mark ref={highlight}>{source.quote}</mark>
              {fullText.slice(index + source.quote.length)}
            </>
          ) : (
            fullText
          )}
        </p>
      </div>
      <footer className="contribution-reader-footer">
        <Button type="button" variant="outline" onClick={onClose}>
          Wróć do oceny
        </Button>
      </footer>
    </>
  );
  if (compact)
    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DialogContent
          className="contribution-source-dialog"
          showCloseButton={false}
          initialFocus={heading}
          finalFocus={returnFocus}
        >
          {content}
        </DialogContent>
      </Dialog>
    );
  return (
    <aside
      className="contribution-source-reader"
      aria-labelledby={headingId}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      {content}
    </aside>
  );
}

export function useContributionSources(
  packet: ContributionPacket | undefined,
  contextKey: string | undefined,
  fallback: RefObject<HTMLElement | null>,
) {
  const [selection, setSelection] = useState<{
    sourceId: string;
    contextKey: string | undefined;
  } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const frame = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );
  const source =
    selection?.contextKey === contextKey
      ? packet?.sources.find((item) => item.id === selection?.sourceId)
      : undefined;
  function returnFocus() {
    return trigger.current?.isConnected ? trigger.current : fallback.current;
  }
  function close() {
    setSelection(null);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      returnFocus()?.focus({ preventScroll: !!trigger.current?.isConnected }),
    );
  }
  const open: OpenContributionSource = (sourceId, element) => {
    trigger.current = element;
    setSelection({ sourceId, contextKey });
  };
  return {
    open,
    panel:
      packet && source ? (
        <SourceReader packet={packet} source={source} onClose={close} returnFocus={returnFocus} />
      ) : undefined,
  };
}
