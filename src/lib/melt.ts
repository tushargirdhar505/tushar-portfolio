/**
 * Shared flag: true while the hero name is mid-melt. The dome reads it and
 * draws at a steady half rate so the two animations don't fight for the
 * same frame on slower laptops.
 */
let melting = false;
export const setMelting = (v: boolean) => {
  melting = v;
};
export const isMelting = () => melting;
