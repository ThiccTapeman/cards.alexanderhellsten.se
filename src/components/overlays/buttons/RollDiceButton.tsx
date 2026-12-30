import { useState } from "react";
import { Play } from "lucide-react";
import { useDice } from "../../DiceContext";
import { Dice } from "../../classes/dice/Dice";

export function RollDiceButton() {
  const { roll } = useDice();
  const [rolling, setRolling] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleRoll() {
    const dice = Dice.instance;
    if (!dice.CanRoll()) return;

    dice.SetCanRoll(false);
    setRolling(true);
    setFailed(false);

    try {
      dice.onRollStarted.Call();
      const results = await roll(2, "pip");
      const values = results.map((die) => die.value);
      const total = values.reduce((sum, value) => sum + value, 0);
      dice.Set(values, total);
      dice.onRollCompleted.Call();
    } catch (error) {
      console.error("Could not roll the dice", error);
      setFailed(true);
    } finally {
      dice.SetCanRoll(true);
      setRolling(false);
    }
  }

  return (
    <button onClick={handleRoll} disabled={rolling} aria-label="Roll dice">
      <Play />
      {failed && <span role="alert">Roll failed. Try again.</span>}
    </button>
  );
}
