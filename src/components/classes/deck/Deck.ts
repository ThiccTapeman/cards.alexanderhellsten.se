import { AbilityType } from "../card/Ability";
import { Card, CardData } from "../card/Card";
import { CardType, CardTypeHandler } from "../card/Type";
import { WeaknessType } from "../card/Weakness";
import { CardIndex } from "../CardIndex";
import { Dice } from "../dice/Dice";
import { Action } from "../Action";
import { ErrorHandler, ErrorType } from "../ErrorHandler";

export type DeckUpdate = "deck" | "choices";

/** Holds the cards in play and the current draw. */
export class Deck {
  cards: DeckCard[] = [];
  choices: Card[] = [];
  timesChosen: number = 0;

  readonly onChanged = new Action<[DeckUpdate]>();
  onCardAdded: Action = new Action();
  onCardRemoved: Action = new Action();

  /** Picks one of the drawn cards and discards the remaining choices. */
  PickCard(index: number): boolean {
    const choice = this.choices[index];
    if (!choice) return false;

    this.choices = [];
    this.AddCard(choice.data.title, 1);
    return true;
  }

  /**
   * Adds a new card to the deck, or if it already exists adds onto the stack
   * @param title The card to add
   * @param amount The amount of cards to add
   */
  AddCard(title: string, amount: number) {
    if (!Number.isInteger(amount) || amount <= 0) return;

    const existing = this.cards.find((card) => card.data.title === title);
    if (existing) {
      existing.stack += amount;
    } else {
      const card = CardIndex.Get(title);
      this.cards.push(new DeckCard(card, amount, this));
    }

    this.onCardAdded.Call();
    this.onChanged.Call("deck");
  }

  /**
   * Removes a card from the deck, if the card amount reaches below or at 0 it removes it entirely
   * @param title The card to remove
   * @param amount The amount to remove
   */
  RemoveCard(title: string, amount: number) {
    if (!Number.isInteger(amount) || amount <= 0) return;
    const card = this.cards.find((c) => c.data.title === title);

    if (!card) {
      return;
    }

    if (amount >= card.stack) {
      this.cards = this.cards.filter((c) => c.data.title !== title);
    } else {
      card.stack -= amount;
    }

    this.onCardRemoved.Call();
    this.onChanged.Call("deck");
  }

  /**
   * Updates the choices
   * @param amount The amount of choices to get
   */
  GetRandomChoices(amount: number) {
    if (!Number.isInteger(amount) || amount <= 0) return;
    this.choices = [];
    for (let i = 0; i < amount; i++) {
      this.choices.push(CardIndex.GetRandomCard());
    }

    this.timesChosen += 1;

    this.onChanged.Call("choices");
  }

  /**
   * Returns true if a card with the title exists in the deck
   */
  Contains(title: string) {
    return this.cards.some((card) => card.data.title === title);
  }

  ContainsType(type?: CardType) {
    return this.cards.some((card) => card.data.type === type);
  }

  /** Evaluates each card once so the breakdown matches the returned sum. */
  CalculateDeck(): [number, DeckCallTrace] {
    const trace = new DeckCallTrace();
    let sum = 0;

    for (const card of this.cards) {
      const [total, result] = card.CalculateCardMultiplier();
      sum += total;
      trace.cardsProcced.cards.push(result);
      trace.abilitiesProcced += result.abilities?.length ?? 0;
      trace.weaknessesProcced += result.weaknesses?.length ?? 0;
    }

    return [sum, trace];
  }
}

export class DeckCard {
  base: Card;
  stack: number;
  deck: Deck;

  constructor(base: Card, stack: number, deck: Deck) {
    this.base = base;
    this.stack = stack;
    this.deck = deck;
  }

  get data() {
    return this.base.data;
  }

  /** Returns the final multiplier and the effects that changed it. */
  CalculateCardMultiplier(): [number, CardCallTrace] {
    const abilities: AbilityCallTrace[] = [];
    const weaknesses: WeaknessCallTrace[] = [];
    let total = this.data.multiplier;

    for (const ability of this.data.abilities) {
      if (ability.IsLocked(this.stack)) continue;
      if (!this.MeetsRequirement(ability.requirementType, ability.requirement)) continue;
      if (Math.random() >= ability.chance) continue;

      total *= ability.multiplier;
      abilities.push(new AbilityCallTrace(ability.title, ability.multiplier));
    }

    for (const weakness of this.data.weaknesses) {
      if (!this.MeetsRequirement(weakness.type, weakness.requirement)) continue;
      if (Math.random() >= weakness.chance) continue;

      total *= weakness.multiplier;
      weaknesses.push(new WeaknessCallTrace(weakness.title, weakness.multiplier));
    }

    const trace = new CardCallTrace(
      this.data.title,
      this.data.type,
      this.data.multiplier,
      total,
      abilities,
      weaknesses
    );
    return [total, trace];
  }

  private MeetsRequirement(
    type: AbilityType | WeaknessType | null,
    requirement: string | number | null
  ): boolean {
    switch (type) {
      case AbilityType.Null:
        return true;
      case AbilityType.Card:
        if (typeof requirement === "string") return this.deck.Contains(requirement);
        break;
      case AbilityType.Category:
        if (typeof requirement === "string") {
          return this.deck.ContainsType(CardTypeHandler.Get(requirement));
        }
        break;
      case AbilityType.Dice:
        if (typeof requirement === "number") return Dice.instance.Contains(requirement);
        break;
    }

    throw new ErrorHandler("Deck", "Invalid requirement for " + type, ErrorType.Value);
  }
}

export type ChoicesData = {
  card: CardData[];
  times: number;
};

export class DeckCallTrace {
  cardsProcced: CardCallList = new CardCallList();
  abilitiesProcced: number = 0;
  weaknessesProcced: number = 0;

  /**
   * Gets all the cards with that type from the deck call
   * @param type The card type to include
   * @returns A CardCallList with all the cards
   */
  GetOfType(type: string): CardCallList {
    return this.GetOfTypes([type]);
  }

  /** Returns matching cards in deck order, once per stack. */
  GetOfTypes(types: string[]): CardCallList {
    const list = new CardCallList();
    for (const card of this.cardsProcced.cards) {
      if (card.type && types.includes(card.type.title)) list.cards.push(card);
    }
    return list;
  }
}

export class CardCallList {
  cards: CardCallTrace[] = [];

  Evaluate(): number {
    let sum = 0;
    this.cards.forEach((c) => {
      sum += c.total;
    });

    return sum;
  }
}

export class CardCallTrace {
  title: string = "";
  type: CardType | null = null;
  multiplier: number = 0;
  total: number = 0;
  abilities: AbilityCallTrace[] | null = null;
  weaknesses: WeaknessCallTrace[] | null = null;

  constructor(
    title: string,
    type: CardType | null,
    multiplier: number,
    total: number,
    abilities: AbilityCallTrace[] | null,
    weaknesses: WeaknessCallTrace[] | null
  ) {
    this.title = title;
    this.type = type;
    this.multiplier = multiplier;
    this.total = total;
    this.abilities = abilities;
    this.weaknesses = weaknesses;
  }
}

export class AbilityCallTrace {
  title: string = "";
  multiplier: number = 0;
  constructor(title: string, multiplier: number) {
    this.title = title;
    this.multiplier = multiplier;
  }
}

export class WeaknessCallTrace {
  title: string = "";
  multiplier: number = 0;

  constructor(title: string, multiplier: number) {
    this.title = title;
    this.multiplier = multiplier;
  }
}
