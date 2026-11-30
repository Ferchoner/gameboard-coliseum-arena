import type { MatchSummaryView } from '@gameboard/contracts';

/**
 * La lista de las partidas en curso del jugador, tal como la lleva la
 * aplicación: se pide a la API al conectar y la ponen al día los avisos
 * personales de cada partida (protocolo, decisión T4; ADR-016, decisión N2).
 */

/** Cómo queda la lista tras un aviso personal, y si con él empieza su turno. */
export interface SummaryUpdate {
  readonly items: readonly MatchSummaryView[];
  /** Le toca ahora en una partida por turnos y antes no le tocaba. Es lo que merece un aviso. */
  readonly turnStarted: boolean;
}

export function applySummary(
  items: readonly MatchSummaryView[],
  summary: MatchSummaryView,
): SummaryUpdate {
  const previous = items.find((item) => item.matchId === summary.matchId);
  const others = items.filter((item) => item.matchId !== summary.matchId);
  const ongoing = summary.status === 'IN_PROGRESS';
  return {
    items: ongoing ? [...others, summary] : others,
    turnStarted:
      ongoing && summary.mode === 'TURN_BASED' && summary.yourTurn && !previous?.yourTurn,
  };
}

/**
 * La lista que llega de la API, con los avisos personales recibidos
 * mientras se pedía puestos encima. La API pudo responder antes de esos
 * cambios, y sin ellos la lista volvería atrás.
 */
export function withSummaries(
  items: readonly MatchSummaryView[],
  summaries: readonly MatchSummaryView[],
): readonly MatchSummaryView[] {
  return summaries.reduce((list, summary) => applySummary(list, summary).items, items);
}

/**
 * Las partidas por turnos en las que empezó su turno entre una lista y la
 * siguiente, con la misma regla que `applySummary`. Sirve cuando la lista
 * llega de la API, por ejemplo al conectar: un aviso personal enviado
 * mientras no había conexión no llega nunca (protocolo, sección 2).
 */
export function turnsStarted(
  previous: readonly MatchSummaryView[],
  next: readonly MatchSummaryView[],
): MatchSummaryView[] {
  return next.filter((item) => applySummary(previous, item).turnStarted);
}

const deadlineOf = (item: MatchSummaryView): number =>
  item.turnDeadlineAt === null ? Number.POSITIVE_INFINITY : Date.parse(item.turnDeadlineAt);

const startOf = (item: MatchSummaryView): number => Date.parse(item.startedAt);

/**
 * Primero las partidas en las que le toca, de la que vence antes a la que
 * vence después. Después las demás, de la más reciente a la más antigua,
 * como las da la API (ADR-016, decisión N3).
 */
export function sortInProgress(items: readonly MatchSummaryView[]): MatchSummaryView[] {
  const mine = items.filter((item) => item.yourTurn).sort((a, b) => deadlineOf(a) - deadlineOf(b));
  const theirs = items.filter((item) => !item.yourTurn).sort((a, b) => startOf(b) - startOf(a));
  return [...mine, ...theirs];
}

/** En cuántas partidas le toca. */
export function yourTurnCount(items: readonly MatchSummaryView[]): number {
  return items.filter((item) => item.yourTurn).length;
}

/** El título de la pestaña, con el número de partidas en las que le toca delante. */
export function titleWithTurns(title: string, count: number): string {
  return count > 0 ? `(${count}) ${title}` : title;
}
