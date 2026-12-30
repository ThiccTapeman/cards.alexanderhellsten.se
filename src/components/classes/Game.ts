import { Deck } from "./deck/Deck";

export class Game {
  readonly deck = new Deck();

  constructor() {
    this.deck.AddCard("High Roller", 1);
    this.deck.AddCard("Auto Hands", 1);
  }
}
