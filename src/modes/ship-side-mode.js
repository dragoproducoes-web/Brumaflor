import { createSpacecraftMode } from './spacecraft-mode.js';
export const createShipSideMode = defaults => createSpacecraftMode({ modeId: 'ship-side', orientation: 'horizontal', defaults });
