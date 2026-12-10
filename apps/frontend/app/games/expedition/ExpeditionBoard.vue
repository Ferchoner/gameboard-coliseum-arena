<script setup lang="ts">
import type {
  ExpeditionAction,
  ExpeditionCardView,
  ExpeditionView,
} from '@gameboard/game-engine/expedition';
import { computed, ref, watch } from 'vue';
import type { BoardProps } from '../game-ui';
import ExpeditionCard from './ExpeditionCard.vue';
import { expeditionStrings as texts } from './texts';

/**
 * El tablero de Expedición (ADR-024, EX17): el mercado arriba, las rutas en
 * el centro y la mano abajo; en el móvil, el mercado, las rutas y los
 * jugadores van en pestañas y la mano queda siempre a la vista. Solo dibuja
 * lo que envía el servidor y emite lo que la persona elige: si una jugada
 * vale lo decide el servidor (ADR-014, K7). Los descartes de la Crecida son
 * la única jugada fuera de turno: el servidor hace activos a los rivales que
 * descartan, así que también van con `canPlay` (EX8).
 */
const props = defineProps<BoardProps<ExpeditionView>>();

const emit = defineEmits<{ play: [action: ExpeditionAction] }>();

const FINISH = 18;
const SQUARES = Array.from({ length: FINISH + 1 }, (_, square) => square);

function nameOf(seat: number): string {
  if (seat === props.yourSeat) return texts.you;
  return props.players.find((one) => one.seat === seat)?.displayName ?? texts.seats[seat] ?? '?';
}

const mine = computed(() => props.view.seats[props.yourSeat]);
const turn = computed(() => props.view.turn);
const pending = computed(() => props.view.pending);
const yourTurn = computed(() => props.canPlay && turn.value?.seat === props.yourSeat);
/** Si toca decidir algo pendiente a quien mira (en su turno, o el descarte de la Crecida). */
const deciding = computed(() => props.canPlay && pending.value !== null);
const free = computed(() => yourTurn.value && pending.value === null);

/** La pestaña abierta en el móvil; en pantallas anchas se ve todo (EX17). */
const TABS = ['ROUTES', 'MARKET', 'PLAYERS'] as const;
const tab = ref<(typeof TABS)[number]>('ROUTES');

// --- Selecciones de las decisiones ------------------------------------------

const picks = ref<string[]>([]);
watch(
  () => props.view,
  () => {
    picks.value = [];
  },
);

function play(action: ExpeditionAction): void {
  emit('play', action);
  picks.value = [];
}

function togglePick(card: string): void {
  picks.value = picks.value.includes(card)
    ? picks.value.filter((one) => one !== card)
    : [...picks.value, card];
}

/** Lo que pasa al tocar una carta de la mano mientras hay una decisión. */
function handPick(card: ExpeditionCardView): void {
  const head = pending.value;
  if (!deciding.value || !head) return;
  if (head.kind === 'RIVAL_DISCARD') play({ type: 'DISCARD', card: card.id });
  else if (head.kind === 'TOP') play({ type: 'RESOLVE', card: card.id });
  else if (head.kind === 'DISCARD') togglePick(card.id);
}

const handPicking = computed(() => {
  const kind = pending.value?.kind;
  return deciding.value && (kind === 'RIVAL_DISCARD' || kind === 'TOP' || kind === 'DISCARD');
});

/** Remanso: la primera carta tocada va a la mano y las demás, encima del mazo en ese orden. */
function lookPick(card: ExpeditionCardView): void {
  if (!deciding.value || pending.value?.kind !== 'LOOK') return;
  togglePick(card.id);
  const looking = props.view.looking;
  if (picks.value.length === looking.length) {
    const [keep, ...order] = picks.value;
    play({ type: 'RESOLVE', card: keep as string, order });
  }
}

function confirmDiscard(): void {
  play({ type: 'RESOLVE', cards: picks.value });
}

// --- Rutas -------------------------------------------------------------------

/** Los exploradores de cada casilla de una ruta. */
function explorersAt(route: number, square: number): number[] {
  return props.view.seats
    .map((seat, index) => ({ index, seat }))
    .filter(({ seat }) => !seat.retired && seat.positions[route] === square)
    .map(({ index }) => index);
}

const squareKind = (square: number) =>
  square === 6 || square === 12
    ? 'refuge'
    : square === FINISH
      ? 'finish'
      : square === 0
        ? 'start'
        : 'trail';

const routeOptions = computed(() =>
  pending.value?.kind === 'ROUTE' && deciding.value ? pending.value.options : [],
);

// --- Mercado -----------------------------------------------------------------

const routeSlots = computed(() =>
  props.view.routes.map((route, index) => ({
    route,
    slots: props.view.market.filter((one) => Math.floor(one.slot / 2) === index && one.slot < 6),
  })),
);
const basicSlots = computed(() => props.view.market.filter((one) => one.slot >= 6));

const priceOf = (card: ExpeditionCardView) =>
  turn.value?.discount ? Math.max(1, (card.cost ?? 0) - 1) : (card.cost ?? 0);

// --- Asientos ----------------------------------------------------------------

const seatsView = computed(() =>
  props.view.seats.map((seat, index) => ({
    ...seat,
    seat: index,
    name: nameOf(index),
    turn: turn.value?.seat === index,
    winner: props.view.winners.includes(index),
  })),
);

const statusText = computed(() => {
  if (props.view.phase === 'FINISHED' || !turn.value) return null;
  const head = pending.value;
  if (head?.kind === 'RIVAL_DISCARD') {
    return head.seats.includes(props.yourSeat) && props.canPlay
      ? texts.chooseDiscard
      : texts.waitingDiscard;
  }
  if (yourTurn.value) return head ? texts.pendingText(head) : texts.yourTurn;
  return texts.turnOf(nameOf(turn.value.seat));
});
</script>

<template>
  <div class="ex-board">
    <p v-if="statusText" class="ex-status" data-status>
      {{ statusText }}
    </p>
    <p v-if="view.lastRound && view.phase !== 'FINISHED'" class="ex-last-round">
      {{ texts.lastRound }}
    </p>

    <!-- Las decisiones que no se toman tocando cartas o rutas. -->
    <div v-if="deciding && pending" class="ex-decision panel" data-decision>
      <template v-if="pending.kind === 'RIVAL'">
        <button
          v-for="seat in pending.options"
          :key="seat"
          type="button"
          class="button"
          :class="`seat-${seat}`"
          :data-rival="seat"
          @click="play({ type: 'RESOLVE', seat })"
        >
          {{ nameOf(seat) }}
        </button>
      </template>
      <template v-else-if="pending.kind === 'ASH'">
        <button type="button" class="button" @click="play({ type: 'RESOLVE', from: 'HAND' })">
          {{ texts.actions.fromHand }}
        </button>
        <button type="button" class="button" @click="play({ type: 'RESOLVE', from: 'DISCARD' })">
          {{ texts.actions.fromDiscard }}
        </button>
      </template>
      <template v-else-if="pending.kind === 'DISCARD'">
        <button type="button" class="button" data-discard-confirm @click="confirmDiscard">
          {{ texts.actions.confirm }} ({{ picks.length }})
        </button>
      </template>
      <template v-else-if="pending.kind === 'LOOK'">
        <div class="ex-cards">
          <ExpeditionCard
            v-for="card in view.looking"
            :key="card.id"
            :card="card"
            as="button"
            :picked="picks.indexOf(card.id) + 1 || null"
            @click="lookPick(card)"
          />
        </div>
      </template>
    </div>

    <div class="ex-tabs" role="tablist" :aria-label="texts.tabs.label">
      <button
        v-for="one in TABS"
        :key="one"
        type="button"
        role="tab"
        class="ex-tab"
        :aria-selected="tab === one"
        :data-tab="one"
        @click="tab = one"
      >
        {{ texts.tabs[one] }}
      </button>
    </div>

    <!-- Mercado -->
    <section
      class="ex-market panel"
      :class="{ 'ex-tab-hidden': tab !== 'MARKET' }"
      aria-labelledby="ex-market-title"
    >
      <h3 id="ex-market-title">{{ texts.market }}</h3>
      <div class="ex-market-rows">
        <div
          v-for="group in routeSlots"
          :key="group.route.route"
          class="ex-market-group"
          :class="`route-${group.route.route.toLowerCase()}`"
        >
          <h4>
            <span aria-hidden="true">{{ texts.routeIcons[group.route.route] }}</span>
            {{ texts.routes[group.route.route] }}
            <span class="muted">· {{ texts.deckLeft(group.route.deckCount) }}</span>
          </h4>
          <div class="ex-cards">
            <div v-for="one in group.slots" :key="one.slot" class="ex-offer" :data-slot="one.slot">
              <ExpeditionCard v-if="one.card" :card="one.card" />
              <button
                v-if="one.card"
                type="button"
                class="button quiet"
                :disabled="!free"
                :data-buy="one.slot"
                @click="play({ type: 'BUY', slot: one.slot })"
              >
                {{ texts.actions.buy }} ({{ priceOf(one.card) }})
              </button>
            </div>
          </div>
        </div>
        <div class="ex-market-group">
          <h4>{{ texts.basics }}</h4>
          <div class="ex-cards">
            <div v-for="one in basicSlots" :key="one.slot" class="ex-offer" :data-slot="one.slot">
              <ExpeditionCard v-if="one.card" :card="one.card" :count="one.count" />
              <button
                v-if="one.card"
                type="button"
                class="button quiet"
                :disabled="!free"
                :data-buy="one.slot"
                @click="play({ type: 'BUY', slot: one.slot })"
              >
                {{ texts.actions.buy }} ({{ priceOf(one.card) }})
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Rutas -->
    <section
      class="ex-routes"
      :class="{ 'ex-tab-hidden': tab !== 'ROUTES' }"
      :aria-label="texts.tabs.ROUTES"
    >
      <div
        v-for="(route, index) in view.routes"
        :key="route.route"
        class="ex-route panel"
        :class="`route-${route.route.toLowerCase()}`"
        :data-route="index"
      >
        <div class="ex-route-head">
          <h4>
            <span aria-hidden="true">{{ texts.routeIcons[route.route] }}</span>
            {{ texts.routes[route.route] }}
          </h4>
          <span class="muted">{{ texts.seals }}: {{ route.seals.join(' · ') || '—' }}</span>
          <button
            v-if="routeOptions.includes(index)"
            type="button"
            class="button"
            :data-choose-route="index"
            @click="play({ type: 'RESOLVE', route: index })"
          >
            {{ texts.routes[route.route] }}
          </button>
        </div>
        <ol class="ex-track">
          <li
            v-for="square in SQUARES"
            :key="square"
            class="ex-square"
            :class="squareKind(square)"
            :title="
              route.finds[square]
                ? texts.finds[route.finds[square]!]
                : squareKind(square) === 'refuge'
                  ? texts.refuge
                  : squareKind(square) === 'finish'
                    ? texts.finish
                    : undefined
            "
          >
            <span class="ex-square-number">{{ square }}</span>
            <span v-if="route.finds[square]" class="ex-find" aria-hidden="true">
              {{ texts.findIcons[route.finds[square]!] }}
            </span>
            <span v-else-if="squareKind(square) === 'refuge'" aria-hidden="true">⛺</span>
            <span v-else-if="squareKind(square) === 'finish'" aria-hidden="true">🚩</span>
            <span class="ex-explorers">
              <span
                v-for="seat in explorersAt(index, square)"
                :key="seat"
                class="ex-explorer"
                :class="`seat-${seat}`"
                :title="nameOf(seat)"
                :data-explorer="`${seat}-${index}`"
              >
                {{ seat + 1 }}
              </span>
            </span>
          </li>
        </ol>
      </div>
      <p class="muted ex-milestones">
        {{ texts.crossing }}: {{ view.crossingSeals.join(' · ') || '—' }} · {{ texts.summit }}:
        {{ view.summitSeals.join(' · ') || '—' }}
      </p>
    </section>

    <!-- Jugadores -->
    <ul class="ex-seats" :class="{ 'ex-tab-hidden': tab !== 'PLAYERS' }">
      <li
        v-for="seat in seatsView"
        :key="seat.seat"
        class="ex-seat panel"
        :class="[
          `seat-${seat.seat}`,
          { turn: seat.turn, retired: seat.retired, winner: seat.winner },
        ]"
        :data-seat="seat.seat"
      >
        <h4>
          <span class="ex-explorer" :class="`seat-${seat.seat}`">{{ seat.seat + 1 }}</span>
          {{ seat.name }}
          <span v-if="seat.retired" class="muted">· {{ texts.retired }}</span>
        </h4>
        <p>
          <strong>{{ texts.score(seat.score.total) }}</strong>
          <span class="muted">
            · {{ texts.scoreDetail(seat.score.seals, seat.score.cards, seat.score.explorers) }}
          </span>
        </p>
        <p class="muted">
          {{ texts.provisions }} {{ seat.provisions }} · {{ texts.handCount(seat.handCount) }} ·
          {{ texts.deckCount(seat.deckCount) }} · {{ texts.discardCount(seat.discard.length) }}
        </p>
        <p class="ex-seals">
          <span v-for="(seal, index) in seat.seals" :key="index" class="ex-seal">
            {{ texts.sealText(seal) }}
          </span>
          <span v-if="seat.seals.length === 0" class="muted">{{ texts.noSeals }}</span>
        </p>
        <details>
          <summary>{{ texts.owned }}</summary>
          <ul class="ex-owned">
            <li v-for="one in seat.owned" :key="one.type">
              {{ one.count }} × {{ texts.cardName(one.type) }}
            </li>
          </ul>
        </details>
      </li>
    </ul>

    <!-- Lo jugado este turno -->
    <section v-if="turn && turn.played.length > 0" class="ex-played" :aria-label="texts.played">
      <h4>{{ texts.played }}</h4>
      <div class="ex-cards">
        <ExpeditionCard v-for="card in turn.played" :key="card.id" :card="card" small />
      </div>
    </section>

    <!-- La mano y las acciones del turno -->
    <section v-if="view.phase !== 'FINISHED' && !mine?.retired" class="ex-hand panel" data-hand>
      <div class="ex-hand-head">
        <h3>{{ texts.hand }}</h3>
        <span v-if="turn && turn.seat === yourSeat" data-energy>
          {{ texts.energy }} <strong>{{ turn.energy }}</strong>
        </span>
        <span data-provisions
          >{{ texts.provisions }} <strong>{{ mine?.provisions ?? 0 }}</strong></span
        >
        <span v-if="turn?.discount && turn.seat === yourSeat" class="muted">{{
          texts.discount
        }}</span>
        <button
          type="button"
          class="button quiet"
          :disabled="!free || (mine?.provisions ?? 0) === 0"
          data-spend
          @click="play({ type: 'SPEND', count: 1 })"
        >
          {{ texts.actions.spend }}
        </button>
        <button
          type="button"
          class="button"
          :disabled="!free"
          data-end-turn
          @click="play({ type: 'END_TURN' })"
        >
          {{ texts.actions.end }}
        </button>
      </div>
      <p v-if="view.hand.length === 0" class="muted">{{ texts.emptyHand }}</p>
      <div class="ex-cards">
        <div v-for="card in view.hand" :key="card.id" class="ex-in-hand" :data-card="card.id">
          <ExpeditionCard
            :card="card"
            :as="handPicking ? 'button' : 'article'"
            :picked="picks.includes(card.id) ? picks.indexOf(card.id) + 1 : null"
            @click="handPick(card)"
          />
          <div v-if="free" class="ex-play">
            <button
              v-if="card.type !== 'REST'"
              type="button"
              class="button"
              data-play-effect
              @click="play({ type: 'PLAY', card: card.id, mode: 'EFFECT' })"
            >
              {{ texts.actions.effect }}
            </button>
            <button
              type="button"
              class="button quiet"
              data-play-energy
              @click="play({ type: 'PLAY', card: card.id, mode: 'ENERGY' })"
            >
              {{ texts.actions.energy }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <p class="muted ex-credit">{{ texts.credit }}</p>
  </div>
</template>
