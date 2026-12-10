<script setup lang="ts">
import type { ExpeditionCardView } from '@gameboard/game-engine/expedition';
import { expeditionStrings as texts } from './texts';

/**
 * Una carta de Expedición, del color de su ruta y con su figura (EX17).
 * Con `as="button"` toda la carta se puede tocar; `picked` es el orden en
 * que se eligió en una decisión.
 */
withDefaults(
  defineProps<{
    card: ExpeditionCardView;
    /** Las que quedan, si es un montón básico. */
    count?: number | null;
    as?: 'article' | 'button';
    picked?: number | null;
    small?: boolean;
  }>(),
  { count: null, as: 'article', picked: null, small: false },
);
</script>

<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    class="ex-card"
    :class="[card.route ? `route-${card.route.toLowerCase()}` : 'route-none', { picked, small }]"
    :data-card-type="card.type"
  >
    <span class="ex-card-top">
      <span v-if="card.route" aria-hidden="true">{{ texts.routeIcons[card.route] }}</span>
      <strong>{{ texts.cardName(card.type) }}</strong>
      <span v-if="picked" class="ex-picked">{{ picked }}</span>
    </span>
    <span v-if="!small" class="ex-card-effect">{{ texts.cardEffect(card.type) }}</span>
    <span v-if="!small" class="ex-card-foot muted">
      <span v-if="card.cost !== null">{{ texts.cost(card.cost) }}</span>
      <span v-if="card.points > 0">{{ texts.points(card.points) }}</span>
      <span v-if="count !== null">{{ texts.left(count) }}</span>
    </span>
  </component>
</template>
