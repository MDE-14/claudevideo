const Q = new URLSearchParams(location.search);
const M = await import('./film.js');
window.DUR = M.DUR; window.SUBS = M.SUBS; window.EV = M.EV;
window.render = Q.get('test') === 'model' ? (() => M.model(Q.get('v') || 'front')) : Q.get('test') === 'cover' ? (() => M.cover()) : (t => M.frame(t));
window.READY = true;
