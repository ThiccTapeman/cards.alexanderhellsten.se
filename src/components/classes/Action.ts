/** Calls the listeners registered for a game event. */
export class Action<Args extends unknown[] = []> {
  private functions: ((...args: Args) => void)[] = [];

  Add(func: (...args: Args) => void) {
    this.functions.push(func);
    return this;
  }

  Remove(func: (...args: Args) => void) {
    this.functions = this.functions.filter((listener) => listener !== func);
  }

  Call(...args: Args) {
    for (const func of this.functions) func(...args);
  }
}
