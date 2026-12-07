<script setup lang="ts">
import type { TidesBirdCard, TidesDieView, TidesSeason } from '@gameboard/game-engine/tides-v2';
import { computed } from 'vue';
import { tidesStrings as texts } from './texts';

/**
 * Un ave de Mareas 2.0.0 dibujada como carta, del color de su estación
 * (ADR-023, MA17; anexo 0.4, sección 5). Sirve para la cima de un montón de
 * aves de paso (`count`) y para las que van a bordo. Con `as="button"` toda la
 * carta se puede tocar. El texto del poder sale de su dato; las de casilla
 * propia la dibujan como las casillas de las islas: qué dado admite y qué da.
 */
const props = withDefaults(
  defineProps<{
    card: TidesBirdCard | null;
    season: TidesSeason;
    /** Las que quedan en el montón, si es un montón. */
    count?: number | null;
    ready?: boolean;
    as?: 'article' | 'button';
    /** El dado puesto en su casilla, si la tiene y está ocupada. */
    die?: TidesDieView | null;
  }>(),
  { count: null, ready: false, as: 'article', die: null },
);

const space = computed(() => (props.card?.power.kind === 'SPACE' ? props.card.power.die : null));
</script>

<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    class="td-card td-bird-card"
    :class="[`land-${season.toLowerCase()}`, { ready, stack: (count ?? 0) > 1 }]"
  >
    <span class="td-card-top">
      <span class="td-card-kind">{{ texts.cards.bird }} · {{ texts.seasons[season] }}</span>
    </span>
    <template v-if="card">
      <span class="td-card-name">{{ texts.birdName(card) }}</span>
      <span class="td-card-label">{{ texts.timings[card.timing] }}</span>
      <span v-if="space" class="td-space td-bird-slot" :class="{ taken: die }">
        <span class="td-space-need">
          <span class="td-figure" aria-hidden="true">{{ texts.cards.spaceSymbols[space] }}</span>
          {{ texts.cards.space[space] }}
        </span>
        <span class="td-space-reward">→ {{ texts.powerText(card.power) }}</span>
        <span v-if="die" class="td-stack">
          <span
            class="td-die"
            :class="[
              `seat-${die.owner}`,
              die.kind === 'BOAT' ? 'boat' : 'element',
              `face-${die.face.toLowerCase()}`,
            ]"
            aria-hidden="true"
            >{{ texts.symbols[die.face] }}</span
          >
        </span>
      </span>
      <span v-else class="td-card-text">{{ texts.powerText(card.power) }}</span>
    </template>
    <span v-else class="td-card-text">{{ texts.cards.emptyPile }}</span>
    <span v-if="count !== null" class="td-card-note">{{ texts.cards.pile(count) }}</span>
    <slot />
  </component>
</template>
