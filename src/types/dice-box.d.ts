declare module "@3d-dice/dice-box" {
  export interface DiceBoxOptions {
    container?: string;
    assetPath?: string;
    theme?: string;
    themeColor?: string;
    scale?: number;
    gravity?: number;
    mass?: number;
    restitution?: number;
    friction?: number;
    linearDamping?: number;
    angularDamping?: number;
    settleTimeout?: number;
    startingHeight?: number;
  }

  export interface RollResult {
    sides: string; // "pip"
    dieType: string; // "pip"
    groupId: number; // group identifier
    rollId: number; // roll identifier
    theme: string; // theme name
    themeColor: string; // hex color
    value: number; // rolled value
  }

  export default class DiceBox {
    constructor(options: DiceBoxOptions);

    init(): Promise<void>;

    roll(
      notation: string,
      options?: { theme?: string; label?: string }
    ): Promise<RollResult[]>;

    clear(): void;

    updateConfig(options: Partial<DiceBoxOptions>): void;


    onDieComplete?: (die: { sides: number | string; value: number }) => void;
    onRollComplete?: (results: RollResult[]) => void;
  }
}
