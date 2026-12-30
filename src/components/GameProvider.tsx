import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Game } from "./classes/Game";
import type { DeckUpdate } from "./classes/deck/Deck";

type GameState = {
  game: Game;
  tick: number;
  lastUpdate: DeckUpdate | null;
};

const GameContext = createContext<GameState | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [game] = useState(() => new Game());
  const [tick, setTick] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<DeckUpdate | null>(null);

  useEffect(() => {
    function onChange(type: DeckUpdate) {
      setLastUpdate(type);
      setTick((previous) => previous + 1);
    }

    game.deck.onChanged.Add(onChange);
    return () => game.deck.onChanged.Remove(onChange);
  }, [game]);

  return (
    <GameContext.Provider value={{ game, tick, lastUpdate }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const state = useContext(GameContext);
  if (!state) throw new Error("Must be inside GameProvider");
  return state.game;
}

export function useGameUpdate(type: DeckUpdate) {
  const state = useContext(GameContext);
  if (!state) throw new Error("Must be inside GameProvider");
  return { shouldUpdate: state.lastUpdate === type, tick: state.tick };
}
