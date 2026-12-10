import type { ExpeditionView } from '@gameboard/game-engine/expedition';
import type { GameTexts } from '../game-ui';
import { expeditionStrings as texts } from './texts';

export const expeditionTexts: GameTexts = {
  seatNames: texts.seats,
  endText(view) {
    const { winners, seats } = view as ExpeditionView;
    const first = winners[0];
    if (first === undefined) return null;
    const points = seats[first]?.score.total ?? 0;
    return winners.length > 1 ? texts.end.shared(points) : texts.end.single(points);
  },
  rejections: texts.rejections,
};
