type PulseListener = (strength: number) => void;

const listeners = new Set<PulseListener>();

/** Matches and bass hits in the hero's network, for the sound wall behind it. */
export const heroPulse = {
  /** Sends a beat, from 0 (a tap) to 1 (a full hit), to everyone listening. */
  send(strength: number): void {
    listeners.forEach((listener) => listener(strength));
  },

  /** Listens for beats; returns a function that stops listening. */
  listen(listener: PulseListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
