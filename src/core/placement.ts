/**
 * Skjermer kan få merker av bilder som står stille lenge. Derfor bytter bildet og teksten side
 * mellom hvert oppslag, og alt flytter seg litt samtidig, mens skjermen likevel tones om.
 */
export type Side = 'left' | 'right';

/** Hvilken side bildet står på. Annenhver gang til venstre og høyre. */
export const sideAt = (turn: number): Side => (turn % 2 === 0 ? 'left' : 'right');

/** Fram og tilbake mellom -reach og reach, ett hakk av gangen, med start i midten. */
function swing(step: number, reach: number): number {
  const period = reach * 4;
  const at = (step + reach) % period;
  return (at <= reach * 2 ? at : period - at) - reach;
}

/**
 * Hvor mange piksler alt skal være flyttet etter et antall bytter av oppslag eller side. `rem` er 1/80 av bredden.
 * Utslaget er høyst en halv rem, og ett bytte flytter bare én piksel, så det ikke synes.
 */
export function nudgeAt(step: number, rem: number): { x: number; y: number } {
  const reach = Math.max(2, Math.floor(rem / 2));
  // Ulike utslag gjør at de to retningene kommer i utakt og dekker en flate, ikke bare en strek.
  return { x: swing(step, reach), y: swing(step, reach - 1) };
}
