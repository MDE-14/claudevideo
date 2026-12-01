"""Original score + foley for EP.1. Run from the library root: .venv/bin/python <project>/score.py <project>"""
import sys, os, json
sys.path.insert(0, '.')
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add, limit

PROJ = sys.argv[1]
EV = json.load(open(os.path.join(PROJ, 'events.json')))['ev']
DUR = 23.0
BPM = 104; B = 60 / BPM
O = 16.9 - 24 * B          # grid origin: beats land on Popo's stomps
bt = lambda bar, beat: O + (bar * 4 + beat) * B
S.seed(11)

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def m(n): name, octv = n[:-1], int(n[-1]); return 12 * (octv + 1) + NOTE[name]
CH = {'F': ['F', 'A', 'C'], 'C': ['C', 'E', 'G'], 'Bb': ['A#', 'D', 'F'], 'Dm': ['D', 'F', 'A'], 'Gm': ['G', 'A#', 'D'], 'C7': ['C', 'E', 'A#']}
# bar → [(beat, chord)]
PROG = {0: [(0, 'F')], 1: [(0, 'C')], 2: [(0, 'F')], 3: [(0, 'Bb'), (2, 'C')], 4: [(0, 'Dm')], 5: [(0, 'Gm'), (2, 'C7')], 6: [(0, 'F')], 7: [(0, 'Bb'), (2, 'C')], 8: [(0, 'F')]}
def chord_at(bar, beat):
    c = None
    for b0, name in PROG.get(bar, [(0, 'F')]):
        if beat >= b0: c = name
    return c

ev = []
def n(t, inst, pitch, dur, vel, pan=0, gain=1.0):
    if 0 <= t < DUR: ev.append((t, inst, pitch, dur, vel, pan, gain))

# —— intro 0–3: a curious kalimba, two low plucks on the book's thumps ——
for t, p in [(0.25, 'C6'), (0.7, 'A5'), (1.15, 'F5'), (1.6, 'G5'), (2.0, 'A5')]: n(t, 'kalimba', p, 1.2, .5, .2)
for t in (2.2, 2.6): n(t, 'contrabass_pizz', 'F2', .5, .8, 0, 1.2)
# the pop: a quick glockenspiel run up
for i, p in enumerate(['F5', 'A5', 'C6', 'F6']): n(3.0 + i * 0.045, 'glockenspiel', p, 1.0, .6, .3)

SILENT = [(13.72, 14.3)]   # the slap: everything stops for a beat
def quiet(t): return any(a <= t < b for a, b in SILENT)

for bar in range(0, 10):
    for k in range(8):   # eighth notes
        beat = k / 2; t = bt(bar, beat)
        if t < 3.4 or t > 22.7 or quiet(t): continue
        c = chord_at(bar, beat); root = CH[c][0]
        grumpy = 14.3 <= t < 16.4
        # bass: pizzicato on beats 1 and 3 (+ a pickup)
        if k in (0, 4): n(t, 'cellos_pizz', m(root + '2') + (12 if m(root + '2') < 40 else 0), .4, .75, -.1, 1.1)
        if k == 7 and not grumpy: n(t, 'cellos_pizz', m(CH[c][2] + '2'), .25, .5, -.1)
        # ukulele off-beat chords
        if k % 2 == 1 and not grumpy:
            for j, p in enumerate(CH[c]): n(t + j * 0.012, 'ukulele', m(p + '4'), .25, .45, .25)
        # percussion
        if k % 2 == 1 and not grumpy: n(t, 'shaker', None, .15, .3, .35)
        if k in (2, 6) and t > 16.85: n(t, 'claps', None, .2, .45, 0)
        if k in (0,) and t > 16.85: n(t, 'woodblock', None, .2, .35, -.3)
        # marimba hook: a bouncy arpeggio with a rest pattern that changes each bar
        pat = [1, 0, 1, 1, 0, 1, 1, 0] if bar % 2 == 0 else [1, 1, 0, 1, 1, 0, 1, 1]
        if pat[k] and not grumpy and not (9.0 <= t < 12.2 and k % 2):
            seq = [CH[c][0], CH[c][1], CH[c][2], CH[c][1]]
            p = m(seq[k % 4] + '5'); p = p - 12 if p > 81 else p
            n(t, 'marimba', p, .3, .55 if t < 9 or t > 16.8 else .42, .15)
        # grumpy: staccato bassoon grumbles
        if grumpy and k in (0, 1, 3, 4, 6):
            seq = ['D3', 'D3', 'F3', 'E3', 'D3'] if t < 15.4 else ['G2', 'G2', 'A#2', 'A2', 'C3']
            n(t, 'bassoon_stac', seq[[0, 1, 3, 4, 6].index(k)], .22, .65, 0, 1.1)

# the pop-up sign: a sparkle run + a held chord
for i, p in enumerate(['C6', 'D6', 'E6', 'F6', 'A6', 'C7']): n(16.3 + i * 0.04, 'glockenspiel', p, 1.4, .55, -.2)
for p in ['F4', 'A4', 'C5']: n(16.85, 'vibraphone', p, 2.0, .45, 0)
# the fact card: two glock "ding" notes
n(10.0, 'glockenspiel', 'A5', 1.2, .5, .3); n(10.12, 'glockenspiel', 'C6', 1.2, .5, .3)
# ending: last chord + glock button
for p in ['F3', 'C4', 'F4', 'A4', 'C5']: n(22.0, 'marimba', p, 1.0, .55, 0)
n(22.0, 'cellos_pizz', 'F2', .6, .8, -.1)
n(22.35, 'glockenspiel', 'F6', 1.6, .55, .2)

music = S.render(ev, dur=DUR)
music = S.room(music, size=.35, mix=.14)

# —— foley ——
rng = np.random.default_rng(3)
fx = np.zeros((int(DUR * SR), 2), np.float32)
def tear(d=0.45):
    out = np.zeros(int(d * SR))
    t = 0.0
    while t < d - 0.03:
        g = X.bp(X.noise(0.03), 1800, 7000) * X.env_exp(0.03, 0.006) * (0.5 + rng.random())
        i = int(t * SR); out[i:i + len(g)] += g[:len(out) - i]; t += 0.008 + rng.random() * 0.025
    out += X.lp(X.noise(d), 900) * X.env_exp(d, 0.12) * 0.6
    return X.norm(out) * 0.9
def puff(d=0.25, f=900): return X.norm(X.lp(X.noise(d), f) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) ** 2) * 0.8
def rustle(d=0.7):
    x = X.bp(X.noise(d), 1500, 6000); tt = X.t_(d); am = (0.5 + 0.5 * np.sin(2 * np.pi * 15 * tt)) * np.sin(np.pi * tt / d)
    return X.norm(x * am) * 0.6
def blip(i):
    d = 0.055; tt = X.t_(d); f = 520 + 260 * ((i * 7919) % 11) / 10
    w = np.sign(np.sin(2 * np.pi * f * tt)) * 0.35 + np.sin(2 * np.pi * f * 2 * tt) * 0.4
    return X.lp(w, 3200) * np.minimum(1, tt / 0.004) * X.env_exp(d, 0.02) * 0.5
def slap():
    d = 0.12; x = X.hp(X.noise(d), 1200) * X.env_exp(d, 0.012) + np.sin(2 * np.pi * 180 * X.t_(d)) * X.env_exp(d, 0.02) * 0.6
    return X.norm(x) * 0.95
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'room': add(fx, X.lp(X.brown(DUR), 400) * 0.02, 0, 1, 0)
    elif ty == 'thump': add(fx, X.thump(0.8, 60), t, 0.45, 0); add(fx, X.creak(0.6), t, 0.15, 0.1)
    elif ty == 'tear': add(fx, tear(), t - 0.03, 0.5, 0)
    elif ty == 'pop': add(fx, X.pop(1.0), t, 0.4, 0)
    elif ty == 'land': add(fx, X.thump(0.7, 90), t, 0.55, 0); add(fx, puff(0.22, 700), t, 0.5, 0)
    elif ty == 'shake': add(fx, rustle(e.get('dur', 0.7)), t, 0.5, 0)
    elif ty == 'whoosh': add(fx, X.whoosh(0.3, 0.8), t, 0.35, 0.2)
    elif ty == 'card': add(fx, puff(0.12, 2500), t, 0.3, 0)
    elif ty == 'slap': add(fx, slap(), t, 0.85, 0)
    elif ty == 'puff': add(fx, puff(0.4, 1200), t, 0.55, 0)
    elif ty == 'popup': add(fx, X.thump(0.6, 110), t + 0.55, 0.5, 0); add(fx, X.whoosh(0.45, 0.7), t, 0.4, 0); add(fx, tear(0.12), t + 0.5, 0.25, 0)
    elif ty == 'stomp': add(fx, X.thump(0.5, 80), t, 0.4, 0); add(fx, puff(0.12, 600), t, 0.3, 0)
    elif ty == 'badge': add(fx, X.pop(0.8), t, 0.4, -0.4)
    elif ty == 'bubble': add(fx, X.pop(0.6), t, 0.25, 0)
    elif ty == 'blip': add(fx, blip(e.get('i', 0)), t, 0.32, 0)

mix = music * 0.78 + fx
mix = limit(mix, 0.95)
sf.write(os.path.join(PROJ, 'mix.wav'), mix, SR)
open(os.path.join(PROJ, 'CREDITS-audio.txt'), 'w').write('\n'.join(S.credits(sorted({e[1] for e in ev}))))
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
