/** Routes stage rendering through the production world/layer pipeline or the isolated QA renderer. */
export function renderStageContent({ modeId, state, definition, renderer, services = {} }) {
  if (!state || !definition) return false;
  const cameraState = services.getCameraState?.() ?? null;

  if (definition.qaOnly === true) {
    if (typeof renderer?.drawStageMode !== 'function') return false;
    return renderer.drawStageMode(modeId, state, definition, cameraState) !== false;
  }

  const drawContent = typeof services.renderMode === 'function'
    ? context => services.renderMode(modeId, state, definition, context, cameraState)
    : null;
  const assets = services.getStageAssets?.(definition.id) ?? renderer?.images ?? {};

  if (typeof renderer?.drawStageScene === 'function') {
    const result = renderer.drawStageScene(
      definition.layers ?? [],
      cameraState,
      drawContent,
      assets,
      definition.id,
    );
    return result?.content !== false;
  }

  // Minimal fallback for custom renderers that do not expose the Canvas scene pipeline.
  if (drawContent) {
    drawContent(renderer?.g ?? renderer);
    return true;
  }
  return false;
}
