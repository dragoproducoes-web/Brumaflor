import { createSpacecraftMode } from './spacecraft-mode.js';
export const createShipTopdownMode = defaults => createSpacecraftMode({ modeId: 'ship-topdown', orientation: 'vertical', defaults });
