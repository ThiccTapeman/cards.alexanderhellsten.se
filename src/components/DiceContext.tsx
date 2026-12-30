// DiceContext.tsx
import React, { createContext, useContext, useRef } from "react";
import type DiceBox from "@3d-dice/dice-box";
import type { RollResult } from "@3d-dice/dice-box";

type DiceContextType = {
  roll: (qty: number, sides: number | string) => Promise<RollResult[]>;
};

const DiceContext = createContext<DiceContextType | null>(null);

export const useDice = () => {
  const ctx = useContext(DiceContext);
  if (!ctx) throw new Error("useDice must be used inside <DiceProvider>");
  return ctx;
};

type ProviderProps = {
  children: React.ReactNode;
  containerId?: string;
  onDieComplete?: (die: { sides: number | string; value: number }) => void;
  onRollComplete?: (results: RollResult[]) => void;
};

export const DiceProvider = ({
  children,
  containerId = "dice-container",
  onDieComplete,
  onRollComplete,
}: ProviderProps) => {
  const diceRef = useRef<DiceBox | null>(null);

  async function roll(qty: number, sides: number | string) {
    if (!diceRef.current) {
      const { default: DiceBox } = await import("@3d-dice/dice-box");
      const box = new DiceBox({
        container: "#" + containerId,
        theme: "smooth-pip",
        themeColor: "#ffffff",
        scale: 6,
      });

      await box.init();
      diceRef.current = box;
    }

    const box = diceRef.current;
    if (onDieComplete) box.onDieComplete = onDieComplete;
    if (onRollComplete) box.onRollComplete = onRollComplete;
    return box.roll(qty + "d" + sides);
  }

  return (
    <DiceContext.Provider value={{ roll }}>
      <div id={containerId} style={{ width: "100%", height: 400 }} />
      {children}
    </DiceContext.Provider>
  );
};
