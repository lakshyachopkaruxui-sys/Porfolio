/** Shared gain coefficients. They do not represent perceived-volume percentages. */
export const AUDIO_MIX = Object.freeze({
  music: .12,
  musicCeiling: .20,
  musicLevel: .60,
  pokemon: .86,
  deck: .028,
  contact: .050,
  bell: .30,
  bicycle: .45 * .35, // Keep 35% of the original rolling level at every speed.
  ridingCueCeiling: .075,
});
