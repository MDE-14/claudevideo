const Q = new URLSearchParams(location.search);
const M = await import('./film.js');
window.DUR = M.DUR; window.SUBS = M.SUBS; window.EV = M.EV;
window.render = Q.get('test') === 'model' ? (() => M.model(Q.get('v') || 'front')) : Q.get('test') === 'profile' ? (() => M.profile(Q.get('bg'))) : Q.get('test') === 'cover' ? (() => Q.get('v') === 'soft' ? M.coverSoft() : M.cover(Q.get('v'))) : (t => M.frame(t));
window.READY = true;
