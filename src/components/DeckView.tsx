// DeckView.tsx
import React from "react";
import { useGame, useGameUpdate } from "./GameProvider";
import { CardView } from "./card/CardView";

export function DeckView() {
  const { shouldUpdate, tick } = useGameUpdate("deck");
  const game = useGame();

  return (
    <div>
      <div>Deck Component</div>
      <div className="grid grid-cols-3 gap-5">
        {game.deck.cards.map((c) => (
          <CardView card={c.base} key={c.data.title} stack={c.stack} />
        ))}
      </div>

      {shouldUpdate && <div>Deck Updated (tick {tick})</div>}
    </div>
  );
}
