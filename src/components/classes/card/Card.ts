import { Ability } from "./Ability";
import { Weakness } from "./Weakness";

import { Rarity } from "./Rarity";
import { CardType } from "./Type";
import { Upgrade } from "./Upgrade";

export type CardData = {
  title: string;
  description: string;
  image: string;
  rarity: Rarity;
  type: CardType;
  multiplier: number;
  upgrades: [Upgrade[], Upgrade[]];
  weaknesses: Weakness[];
  abilities: Ability[];
};

export class Card {
  readonly data: CardData;

  /**
   * Creates and loads a card with the title.
   * @param title The card that will be loaded onto the class.
   */
  constructor(data: CardData) {
    this.data = data;
  }
}
