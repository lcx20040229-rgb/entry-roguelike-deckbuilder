// input.js — mouse and keyboard, translated into game actions. Hit regions
// are registered by the renderer each frame; the topmost one wins.
export function attachInput(canvas, state, handlers) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  const hitAt = (x, y) => {
    for (let i = state.hits.length - 1; i >= 0; i--) {
      const hit = state.hits[i];
      if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) return hit;
    }
    return null;
  };
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGame(event);
    const hit = hitAt(x, y);
    state.hoverCard = hit && (hit.action === 'card' || hit.action === 'rewardCard' || hit.action === 'choice')
      ? hit.data : null;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = toGame(event);
    const hit = hitAt(x, y);
    if (hit) handlers.onAction(hit.action, hit.data);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '9') handlers.onAction('cardKey', Number(event.key) - 1);
    else if (event.key === ' ' || event.key === 'Enter' || event.key.toLowerCase() === 'e') {
      event.preventDefault();
      handlers.onAction('endTurnKey');
    } else if (event.key.toLowerCase() === 'd') handlers.onAction('deckKey');
    else if (event.key.toLowerCase() === 'p') handlers.onAction('potionKey');
    else if (event.key === 'Escape') handlers.onAction('escapeKey');
  });
}
