import { LEVELS } from "./levels";
import { LEVELS_2 } from "./levels2";

/** Tiap "Level" berisi 9 gambar: 3 mudah, 3 sedang, 3 sulit. */
export const LEVELS_PER_WORLD = 9;
export const WORLDS = [LEVELS, LEVELS_2];
export const ALL_LEVELS = WORLDS.flat();
