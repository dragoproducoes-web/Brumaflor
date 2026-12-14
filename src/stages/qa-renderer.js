const WIDTH = 960;
const HEIGHT = 540;
const finite = value => typeof value === 'number' && Number.isFinite(value);

function actorFor(modeId, state) {
  if (modeId === 'vehicle-topdown' || modeId === 'vehicle-side') return state.vehicle;
  if (modeId === 'ship-side' || modeId === 'ship-topdown') return state.ship;
  return state.player;
}

function bodyCenter(body, fallback) {
  return body && finite(body.x) && finite(body.y)
    ? { x: body.x + (finite(body.w) ? body.w : 28) / 2, y: body.y + (finite(body.h) ? body.h : 38) / 2 }
    : fallback;
}

function screenPoint(x, y, focus, zoom) {
  return { x: WIDTH / 2 + (x - focus.x) * zoom, y: HEIGHT / 2 + (y - focus.y) * zoom };
}

function drawEntity(ctx, entity, focus, zoom, fill, stroke, heading = 0) {
  if (!entity || !finite(entity.x) || !finite(entity.y)) return;
  const w = Math.max(3, (finite(entity.w) ? entity.w : 24) * zoom);
  const h = Math.max(3, (finite(entity.h) ? entity.h : 24) * zoom);
  const point = screenPoint(entity.x + (entity.w || 24) / 2, entity.y + (entity.h || 24) / 2, focus, zoom);
  ctx.save();
  ctx.translate(point.x, point.y);
  if (finite(heading)) ctx.rotate(heading);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1, 2 / zoom);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#efffe9';
  ctx.beginPath();
  ctx.moveTo(w * 0.22, 0);
  ctx.lineTo(-w * 0.12, -h * 0.18);
  ctx.lineTo(-w * 0.12, h * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draws deliberately abstract, QA-only geometry. It is never used as production art. */
export function drawQaStageMode(ctx, modeId, state, definition, cameraState = null) {
  if (!ctx || !state || definition?.qaOnly !== true) return false;
  if (typeof ctx.save !== 'function' || typeof ctx.fillRect !== 'function' || typeof ctx.restore !== 'function') return false;

  const bounds = state.bounds ?? definition.bounds ?? { width: WIDTH, height: HEIGHT };
  const body = actorFor(modeId, state);
  const fallback = { x: bounds.width / 2, y: bounds.height / 2 };
  const focus = cameraState && finite(cameraState.x) && finite(cameraState.y)
    ? { x: cameraState.x + WIDTH / 2, y: cameraState.y + HEIGHT / 2 }
    : bodyCenter(body, fallback);
  const zoom = finite(cameraState?.zoom) && cameraState.zoom > 0
    ? cameraState.zoom
    : finite(definition.camera?.zoom) && definition.camera.zoom > 0 ? definition.camera.zoom : 1;
  const palette = {
    topdown: ['#163b38', '#67d8aa'], jetpack: ['#3a2f4c', '#e5a9ff'],
    'vehicle-topdown': ['#49352d', '#ffc47b'], 'vehicle-side': ['#354537', '#d0d98b'],
    'ship-side': ['#172f4a', '#86dcff'], 'ship-topdown': ['#202b50', '#adbbff'],
    platformer: ['#203b32', '#b9e4a1'],
  }[modeId] ?? ['#1c3040', '#9bc6da'];

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#07111c';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Three independent atmospheric planes make the test viewport read as a depth stack.
  for (let layer = 0; layer < 3; layer++) {
    ctx.globalAlpha = [0.16, 0.11, 0.07][layer];
    ctx.fillStyle = palette[layer === 0 ? 0 : 1];
    const shift = ((state.elapsed || 0) * (layer + 1) * 7) % 180;
    for (let i = -1; i < 8; i++) {
      const x = i * 180 - shift * (0.18 + layer * 0.16);
      const y = 72 + ((i * 73 + layer * 59) % 230);
      ctx.beginPath();
      ctx.ellipse(x + 70, y, 62 + layer * 10, 18 + layer * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // World-space guide grid; visual only, never collision geometry.
  const left = focus.x - WIDTH / (2 * zoom);
  const right = focus.x + WIDTH / (2 * zoom);
  const top = focus.y - HEIGHT / (2 * zoom);
  const bottom = focus.y + HEIGHT / (2 * zoom);
  const gridStep = modeId.includes('ship') ? 100 : 120;
  ctx.strokeStyle = '#9ccbc51c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = Math.floor(left / gridStep) * gridStep; x <= right; x += gridStep) {
    const sx = screenPoint(x, 0, focus, zoom).x;
    ctx.moveTo(sx, 0); ctx.lineTo(sx, HEIGHT);
  }
  for (let y = Math.floor(top / gridStep) * gridStep; y <= bottom; y += gridStep) {
    const sy = screenPoint(0, y, focus, zoom).y;
    ctx.moveTo(0, sy); ctx.lineTo(WIDTH, sy);
  }
  ctx.stroke();

  // Stage bounds and configured solid obstacles.
  const origin = screenPoint(0, 0, focus, zoom);
  ctx.strokeStyle = `${palette[1]}88`;
  ctx.lineWidth = Math.max(1, 2 / zoom);
  ctx.strokeRect(origin.x, origin.y, bounds.width * zoom, bounds.height * zoom);
  ctx.fillStyle = '#829c9b55';
  for (const solid of state.solids ?? []) {
    const point = screenPoint(solid.x, solid.y, focus, zoom);
    ctx.fillRect(point.x, point.y, solid.w * zoom, solid.h * zoom);
  }
  for (const ramp of state.ramps ?? []) {
    const point = screenPoint(ramp.x, ramp.y, focus, zoom);
    ctx.fillStyle = '#b8c58a55';
    ctx.fillRect(point.x, point.y, ramp.w * zoom, ramp.h * zoom);
  }
  if (finite(state.floorY)) {
    const floor = screenPoint(0, state.floorY, focus, zoom).y;
    ctx.strokeStyle = '#d3da9c99'; ctx.beginPath(); ctx.moveTo(0, floor); ctx.lineTo(WIDTH, floor); ctx.stroke();
  }

  // Enemies and moving objects remain visibly distinct from collision solids.
  for (const enemy of state.enemies ?? []) drawEntity(ctx, enemy, focus, zoom, '#a84b4b', '#ffd2a7', 0);
  for (const object of state.interactiveObjects ?? []) {
    const appearance = object.state === 'charged'
      ? ['#f1c75b', '#fff2b2']
      : object.state === 'held' || object.state === 'shaking'
        ? ['#65d9c5', '#d5fff5']
        : object.state === 'thrown'
          ? ['#e8a55c', '#ffe0a8']
          : ['#587f91', '#b6e5e9'];
    drawEntity(ctx, object, focus, zoom, appearance[0], appearance[1], object.rotation ?? 0);
    const center = screenPoint(object.x + object.w / 2, object.y - 8, focus, zoom);
    ctx.fillStyle = appearance[1];
    ctx.font = '10px system-ui';
    ctx.fillText(`${object.id} · ${object.state} · ${Math.round(object.energy ?? 0)}`, center.x - 24, center.y);
  }
  for (const projectile of state.projectiles ?? []) {
    const point = screenPoint(projectile.x, projectile.y, focus, zoom);
    ctx.fillStyle = '#fff0a1'; ctx.beginPath(); ctx.arc(point.x, point.y, Math.max(2, 4 * zoom), 0, Math.PI * 2); ctx.fill();
  }
  if (body) {
    const heading = finite(body.heading) ? body.heading : finite(state.aimAngle) ? state.aimAngle : 0;
    drawEntity(ctx, body, focus, zoom, palette[0], palette[1], heading);
  }

  // Compact telemetry is part of the QA view, not the game's production HUD.
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#07131de8'; ctx.fillRect(16, 14, 330, 66);
  ctx.strokeStyle = `${palette[1]}99`; ctx.strokeRect(16, 14, 330, 66);
  ctx.fillStyle = palette[1]; ctx.font = 'bold 15px system-ui'; ctx.fillText(`QA MODE // ${modeId.toUpperCase()}`, 28, 37);
  ctx.fillStyle = '#e4f1eb'; ctx.font = '12px system-ui';
  ctx.fillText(`${definition.name ?? definition.id}  ·  ${definition.archetype}`, 28, 57);
  const health = finite(body?.health) ? `HP ${Math.max(0, body.health)}` : '';
  const fuel = finite(body?.fuel) ? `FUEL ${Math.round(body.fuel)}` : '';
  const speed = finite(body?.speed) ? `VEL ${Math.round(Math.abs(body.speed))}` : '';
  ctx.fillStyle = '#d2dfdc'; ctx.fillText([health, fuel, speed, `ZOOM ${zoom.toFixed(2)}×`, `T ${(state.elapsed ?? 0).toFixed(1)}s`].filter(Boolean).join('  ·  '), 28, 72);
  ctx.fillStyle = '#d5e1dc'; ctx.font = '11px system-ui';
  ctx.fillText('WASD move · J fire · E grab · Q shake · F throw · R release · ESC pause', 18, HEIGHT - 17);
  ctx.restore();
  return true;
}
