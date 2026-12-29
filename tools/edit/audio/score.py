# "Who's the scared dog?" : the soundtrack. 140 bpm, half time, G minor. the riser, the lead and the villain are one sound: the motor of a small vacuum cleaner
import functools, os, subprocess, sys, numpy as np
from synth import *
import synth as S
B = 60/140; END = 80*B; N = int((END+.5)*SR); OUT = os.path.dirname(os.path.abspath(__file__))+'/'; memo = functools.lru_cache(None); R = np.random.default_rng(5)
class Bus:
    def __init__(s): s.b, s.r, s.h = (np.zeros((N, 2)) for _ in range(3))
    def put(s, at, x, g=1., p=0., room=0., hall=0., w=0., end=None, sec=0.):
        """at / end: beats of the film. sec: a little later, in seconds"""
        i = int(round(((at if end is None else end)*B+sec)*SR))-(0 if end is None else len(x)); y = pan(x, p, w)*g
        if i < 0: y = y[-i:]; i = 0
        e = min(N, i+len(y)); y = y[:max(0, e-i)]; s.b[i:e] += y
        if room: s.r[i:e] += y*room
        if hall: s.h[i:e] += y*hall
D, M, L, F, U = (Bus() for _ in range(5))   # drums, music, low end, effects, the chat
kicks = []; curve = lambda pts, n: np.interp(np.arange(n)/SR/B, [a for a, _ in pts], [v for _, v in pts])
def tvlp(x, fc, o=2., q=0.):
    """a filter that moves. fc: hz per sample. q: a little bump at the edge"""
    n = len(x); f, tt, Z = sg.stft(np.concatenate([x, np.zeros(2048)]), SR, nperseg=1024, noverlap=768); c = np.interp(tt, np.arange(n)/SR, fc)[None]; f = np.maximum(f, 1)[:, None]; G = 1/np.sqrt(1+(f/c)**(2*o)); G *= 1+q*np.exp(-.5*(np.log2(f/c)/.22)**2); _, y = sg.istft(Z*G, SR, nperseg=1024, noverlap=768); return y[:n]
# ---------- the chat ----------
def tick(v=1., hard=0): # a key of the phone under a thumb
    t = T(.05); f = 1900*(1+R.uniform(-.08, .08)); x = bp(noise(.05), 1800, 7500, 1)*np.exp(-t/.0022)*1.5+reso(noise(.05), f, 6)*np.exp(-t/.006)*2.2+np.sin(PI2*(205+R.uniform(-12, 12))*t)*np.exp(-t/.011)*(.55+.5*hard); return fade(x, .0002, .01)*v*.55
def tone(n, d=.32, soft=1.): t = T(d); f = hz(n); return fade((np.sin(PI2*f*t+.55*np.exp(-t/.03)*np.sin(PI2*2*f*t))+.22*np.sin(PI2*2*f*t)*np.exp(-t/.05))*np.exp(-t/(.085*soft)), .0015, .03)
def sent(b, g=1.): U.put(b, tone(74, .30), .22*g, room=.25, hall=.10); U.put(b, tone(79, .45), .24*g, room=.25, hall=.16, sec=.075); U.put(b, tick(1.2, 1), .8*g); U.put(b, whoosh(.34, 700, 4200, .5, .7), .10*g, hall=.1, sec=.02)
def got(b, g=1., n=62, p=0.): U.put(b, tone(n, .34, 1.1), .26*g, p, room=.35, hall=.10); U.put(b, tone(n+7, .22, .7), .10*g, p, room=.3, sec=.012); U.put(b, thump(.16), .20*g)
def blip(b, n, g=1., p=0.): U.put(b, tone(n, .16, .45), .12*g, p, room=.4, hall=.12)
# ---------- hits ----------
def _imp(d=2.6, f=38, bright=1., seed=1):
    r = np.random.default_rng(seed); t = T(d); s = np.sin(phase(f+95*np.exp(-t/.045)))*np.exp(-t/.48); body = lp(noise(d), 330)*np.exp(-t/.10)*2.2; cl = sum(np.sin(PI2*q*t+r.uniform(0, 6))*np.exp(-t/e)*a for q, e, a in ((213, .5, .5), (317, .42, .42), (463, .36, .40), (587, .30, .30), (811, .24, .28), (1103, .2, .22), (1579, .15, .18), (2311, .1, .14)))*bright*.34; sn = hp(noise(d), 1800)*np.exp(-t/.022)*.9*bright+bp(noise(d), 500, 3200, 1)*np.exp(-t/.16)*.7*bright
    return norm(fade(np.tanh(s*1.7+body)*.9+cl+sn*.8, .0004, .3))
IMP = memo(_imp)
def hitb(b, g=1., f=38, bright=1., seed=1, hall=.20): F.put(b, IMP(2.6, f, bright, seed), .50*g, hall=hall, room=.1, w=7)
def k(b, g=1.): D.put(b, KI(), .95*g); kicks.append((b*B, g))
KI = memo(lambda: kick(.42, 170, 47, .16, .75)); CL = memo(clap); SN = memo(snare); HA = memo(hat)
def s(b, g=1.): D.put(b, CL(), .55*g, room=.35, hall=.06, w=9); D.put(b, SN(), .50*g, room=.25); D.put(b, bp(noise(.3), 300, 1500, 1)*np.exp(-T(.3)/.05), .35*g, room=.3)
def h(b, g=1., p=.22, o=0): D.put(b, HA(.26, .08) if o else HA(.05, .011+.004*(int(b*8) % 3)), (.17 if o else .15)*g, p)
def roll(a, b, n, g0=.5, g1=1., p0=-.3, p1=.3):
    for i in range(n): u = i/max(1, n-1); h(a+(b-a)*i/n, g0+(g1-g0)*u, p0+(p1-p0)*u)
def tom(b, n=43, g=1., p=0.): t = T(.45); D.put(b, norm(fade(np.sin(phase(hz(n)*(1+.7*np.exp(-t/.025))))*np.exp(-t/.13)+bp(noise(.45), 200, 1800, 1)*np.exp(-t/.02)*.7, .0005, .05)), .55*g, p, room=.35, hall=.08)
# ---------- low end: heard on a phone too, because it is bent until it has overtones ----------
def low(b, n, d, g=1., to=None, drive=2.6):
    d *= B; t = T(d); f = hz(n) if to is None else hz(n)*2**((to-n)/12*np.clip((t/d-.25)/.6, 0, 1)**1.4); f = f*(1+1.9*np.exp(-t/.016)); x = np.sin(phase(np.broadcast_to(f, t.shape)))*np.exp(-t/max(.25, d*1.1)); y = np.tanh(x*drive)*.8; m = lp(hp(np.tanh(x*9+.25), 170), 2600)*.62*np.exp(-t/max(.2, d*.8)); L.put(b, fade(y+m, .0015, .03), .52*g)
# ---------- the motor ----------
def motor(f, amp, load=.6, seed=0, air=1., body=1.):
    """f: its whine in hz over time. it has a commutator (sparks once per turn), a fan (air) and a cheap plastic case"""
    n = len(f); r = np.random.default_rng(seed); f = f*(1+.0035*lp(r.normal(size=n), 22)*28); p = phase(f); w = sum(a*np.sin(k_*p+k_*k_*.7) for k_, a in ((1, 1.), (2, .55), (3, .52), (4, .24), (5, .30), (6, .15), (8, .13), (11, .09), (14, .06)) if k_*f.max() < 20000); w += .7*body*np.sin(.5*p+1)+.35*body*np.sin(1.5*p)
    sp = np.clip(np.cos(p*.5), 0, 1)**10*hp(r.normal(size=n)*.35, 1500)*2.4; wind = lp(hp(r.normal(size=n)*.35, 420), 5200)*.75*air; x = np.tanh((w*.42+sp+wind*.6)*(1+load*2.2)); return x*np.broadcast_to(amp, n)
def saws(f, amp, det=(-14, -8, -3, 4, 9, 15), top=9000):
    n = len(f); y = np.zeros((n, 2)); t = np.arange(n)/SR
    for i, c in enumerate(det):
        p = phase(f*2**(c/1200))+i*1.7; v = np.zeros(n); k_ = 1
        while k_*f.min() < top and k_ < 46: v += np.where(k_*f < top, 1/k_, 0)*np.sin(k_*p); k_ += 1
        a = (i/(len(det)-1)*2-1)*.8; y[:, 0] += v*np.cos((a+1)*np.pi/4); y[:, 1] += v*np.sin((a+1)*np.pi/4)
    return y/len(det)*np.broadcast_to(amp, n)[:, None]
def gate(n, pts): # loudness over time, in beats
    return curve(pts, n)
def lead(a, b, notes, amps, fc, g=1., load=.8, mix=.55, slide=.05, seed=0, hall=.12, air=1.):
    """the motor plays a tune. notes: [(beat, midi)], it slides between them like a real one"""
    n = int((b-a)*B*SR); pts = []
    for i, (t0, m) in enumerate(notes): pts += ([(t0-a, m)] if i == 0 else [(t0-a, notes[i-1][1]), (t0-a+slide, m)])
    f = hz(curve(pts, n)); am = curve([(q-a, v) for q, v in amps], n); f = f*(1+.006*np.sin(PI2*5.6*np.arange(n)/SR)); mo = motor(f, 1, load, seed, air); sw = saws(f, 1); fc = curve([(q-a, v) for q, v in fc], n); x = np.stack([tvlp(mo*mix+sw[:, c]*(1-mix)*2.2, fc, 2, .8) for c in (0, 1)], 1); x = np.tanh(x*1.5)*am[:, None]; M.put(a, fade(x, .003, .012), .40*g, hall=hall, room=.12)
def pad5(a, b, notes, g=1., fc=((0, 900), (1, 900)), att=.5, rel=.6, hall=.35):
    n = int((b-a)*B*SR); t = np.arange(n)/SR; y = sum(saws(np.full(n, hz(m)), 1, (-9, -4, 3, 8), 5000) for m in notes)/len(notes); c = np.interp(np.linspace(0, 1, n), [q for q, _ in fc], [v for _, v in fc]); y = np.stack([tvlp(y[:, i], c, 1.5) for i in (0, 1)], 1); e = np.clip(t/att, 0, 1)*np.clip((n/SR-t)/rel, 0, 1); M.put(a, y*e[:, None], .30*g, hall=hall)
def braam(b, notes, d=1.8, g=1., top=2600):
    n = int(d*SR); t = np.arange(n)/SR; y = sum(saws(hz(m)*(1-.03*np.exp(-t/.06)), 1, (-11, -5, 4, 12), 6000)*(1.3 if m < 45 else 1) for m in notes)/len(notes); fc = 180+top*np.exp(-t/.42)*np.clip(t/.03, 0, 1); y = np.stack([tvlp(y[:, i], fc, 2, .5) for i in (0, 1)], 1); y = np.tanh(y*5)*np.clip(t/.012, 0, 1)[:, None]*(np.exp(-t/(d*.42))*np.clip((d-t)/.3, 0, 1))[:, None]; M.put(b, y, .42*g, hall=.30, room=.1)
def stabm(b, notes, g=1., d=.34, top=5200, hall=.14): # a short, wide, bright chord
    n = int(d*SR); t = np.arange(n)/SR; y = sum(saws(np.full(n, hz(m)), 1, (-13, -6, 5, 12), 9000) for m in notes)/len(notes); y = np.stack([tvlp(y[:, i], 260+top*np.exp(-t/.09), 2, .4) for i in (0, 1)], 1); y = np.tanh(y*3.2)*np.exp(-t/(d*.42))[:, None]; M.put(b, fade(y, .002, .03), .40*g, hall=hall, room=.12)
def ping(b, n, g=1., p=0., d=2.0): t = T(d); f = hz(n); M.put(b, fade(sum(a*np.sin(PI2*f*q*t)*np.exp(-t/e) for q, a, e in ((1, 1, .5), (2.76, .45, .28), (5.40, .25, .14), (8.93, .12, .07))), .001, .2), .16*g, p, hall=.5)
def rise(a, b, f0=300, f1=8000, g=1., bw=.55): F.put(0, riser((b-a)*B, f0, f1, bw), .34*g, end=b, w=11, hall=.05)
def suck(b, d=1.0, g=1.): x = IMP(2.6, 40, 1.3, 4)[:int(d*B*SR)][::-1]; F.put(0, x*np.linspace(0, 1, len(x))**1.7, .42*g, end=b, w=9)
def swish(b, d, f0, f1, g=1., p0=-.9, p1=.9, peak=.5): # goes past your head
    x = whoosh(d*B, f0, f1, peak, .8); u = np.linspace(0, 1, len(x)); a = p0+(p1-p0)*u; y = np.stack([x*np.cos((a+1)*np.pi/4), x*np.sin((a+1)*np.pi/4)], 1)*1.4; F.put(b, y, .34*g, hall=.10)
def chain(b, d=.5, g=1., p=0., n=34): # the collar of the head of security
    for i in range(n):
        q = R.uniform(0, 1)**.9*d*B; t = T(.10); f = R.uniform(2600, 7600); F.put(b, fade((np.sin(PI2*f*t)+.5*np.sin(PI2*f*1.51*t))*np.exp(-t/R.uniform(.008, .028)), .0004, .01), .050*g*R.uniform(.3, 1), p+R.uniform(-.3, .3), room=.5, hall=.1, sec=q)
def paws(a, b, step=.25, g=1., p0=-.6, p1=.6, claws=1.): # somebody runs over a wooden floor
    i = 0; q = a
    while q < b:
        u = (q-a)/(b-a); t = T(.12); x = lp(noise(.12), 300)*np.exp(-t/.018)*3+np.sin(phase(95+70*np.exp(-t/.01)))*np.exp(-t/.03)*.8+hp(noise(.12), 2600)*np.exp(-t/.0025)*.6*claws; F.put(q, fade(x, .0005, .02), .34*g*(1 if i % 2 == 0 else .72), p0+(p1-p0)*u, room=.35); q += step*(.62 if i % 2 == 0 else 1.38); i += 1
def heart(b, g=1.):
    for q, a in ((0, 1.), (.42, .7)): t = T(.30); L.put(b+q, fade(np.sin(phase(46+40*np.exp(-t/.02)))*np.exp(-t/.07)+lp(noise(.30), 160)*np.exp(-t/.03)*.8, .002, .05), .62*g*a)
def buzz(a, b, g=1., n=50): # mains hum
    m = int((b-a)*B*SR); t = np.arange(m)/SR; x = sum(np.sin(PI2*n*k_*t+k_)*(1/k_**.6)*(1 if k_ % 2 == 0 else .45) for k_ in range(1, 26)); F.put(a, fade(np.tanh(x*.5), .02, .02), .05*g)
def zap(b, d=.12, g=1., sec=0.): t = T(d); x = hp(noise(d), 1300)*(R.random(len(t)) > .985).astype(float)*9+hp(noise(d), 2200)*.5; x = lp(x, 9000)*(.55+.45*np.sign(np.sin(PI2*100*t+1)))*np.exp(-t/(d*.4)); F.put(b, fade(np.tanh(x*2), .0004, .01), .32*g, R.uniform(-.35, .35), room=.2, hall=.12, sec=sec)
Gm, Eb, Cm, D7 = (55, 58, 62, 67), (51, 58, 63, 67), (48, 55, 63, 67), (50, 57, 62, 66)

# 1. the question ---------------------------------------------------------------------------------------------------------------------------
LN = ["who's the", 'scared dog', 'in this edit?']
for l, a, b, t0 in ((0, 0, 5, .5), (0, 6, 9, 1.5), (1, 0, 6, 2), (1, 7, 10, 3), (2, 0, 2, 4), (2, 3, 7, 4.5), (2, 8, 12, 5.25), (2, 12, 13, 6)):
    for i in range(a, b): U.put(t0+(i-a)*.125, tick(1.35 if i == a else 1., i == a), .85, R.uniform(-.12, .12), room=.12)
    if LN[l][b:b+1] == ' ': U.put(t0+(b-a)*.125, tick(1.1, 1), .8, room=.12)
pad5(0, 12.2, (43, 50, 55), .55, ((0, 160), (.5, 420), (.66, 300), (.95, 1500), (1, 1800)), 1.6, .10); F.put(0, whoosh(.5, 180, 900, .3, .9), .20, hall=.2)
heart(0, .8); heart(2, .9); heart(4, 1.); F.put(2, whoosh(.25, 300, 1500, .2, .8), .12, -.3, hall=.2); F.put(4, whoosh(.25, 300, 1500, .2, .8), .12, .3, hall=.2)
for b, n in ((.5, 67), (2, 70), (3, 67), (4, 74), (5.25, 72)): ping(b, n, .45, (-.4, .4, -.2, .3, 0)[int(b) % 5], 1.6)
low(6, 31, 1.5, .62, 19); ping(6, 79, .8); F.put(5.8, whoosh(.36, 260, 2600, .7, .8), .26, hall=.15); blip(6.3, 74, .8); sent(7, 1.15); hitb(7, .34, 40, .35)
swish(7.25, .85, 300, 5200, 1.25, 0, 0, .82); rise(6.6, 8, 260, 5200, .55)

# 2. fourteen dogs are typing ----------------------------------------------------------------------------------------------------------------
hitb(8, .62, 38, .6); low(8, 31, 2.2, .70); k(8, .8)
for i in range(13): blip(8.5+i*.125, (62, 67, 70, 74, 79, 74, 70, 82, 79, 74, 86, 82, 79)[i], .85+.02*i, (-.7, .6, -.3, .8, -.8, .3, .7, -.5, .1, -.6, .5, -.2, .4)[i])
for i, b in enumerate((8.5, 9, 9.5, 10)): U.put(b, tick(1.3, 1), .8); h(b+.25, .5)
for q in range(4):
    for i in range(3): U.put(8+q+(i*.165+.25) % 1, tone(55+(0, 3, 7)[i], .14, .5), .10, (-.25, 0, .25)[i], room=.3)
heart(9, .6); heart(10, .8); rise(10, 12, 300, 9000, 1.1); suck(12, 1.4, .8); roll(11, 11.5, 4, .3, .5); roll(11.5, 12, 6, .4, .9)
n = int(1.6*B*SR); f = hz(curve([(0, 31), (1.6, 55)], n)); M.put(10.4, fade(tvlp(motor(f, np.linspace(0, 1, n)**2, .4, 7), curve([(0, 300), (1.6, 3800)], n)), .01, .004), .22, hall=.1)

# 3. five answers ----------------------------------------------------------------------------------------------------------------------------
for i, (b, ch, r) in enumerate(((12, Gm, 31), (14, Eb, 27), (16, Cm, 36), (18, D7, 38), (20, Gm, 31))):
    hitb(b, (.95, .62, .62, .66, .85)[i], 38, (.9, .55, .6, .6, .8)[i], i+2); k(b, .95); low(b, r if r > 28 else 39, 1.7 if i < 4 else 2.4, .85, None if i else 31); stabm(b, ch, (.9, .6, .6, .65, .85)[i], .5, 3200, .3); got(b+(.42 if i == 0 else .30), 1.05, (62, 63, 60, 62, 55)[i]); swish(b-.28, .5, 500, 2600, .5, -.8 if i % 2 else .8, .8 if i % 2 else -.8, .6)
    for q in range(4 if b < 20 else 5): # a clock, not a beat
        a = b+q*.5; h(a+.25, .55, .3); M.put(a, pluck(ch[(q*2) % 4]+12, .24, 1700), .16, -.35 if q % 2 else .35, hall=.22)
        if q % 2 == 1 or b >= 20: D.put(a, snap(), .15, -.2, room=.5)
    if b < 20: D.put(b+1, snap(), .42, .1, room=.5, hall=.12); k(b+1.5, .5)
    x = voice(66+6*i+18*np.sin(PI2*.9*T(.62)), .62, [(330, 130, 1.), (760, 220, .5), (1900, 500, .16)], 1.3, .55, lambda t: np.clip(t/.12, 0, 1)*np.clip((.62-t)/.3, 0, 1)); F.put(b+.02, lp(x, 1900), (.16, .13, .12, .10, .20)[i], hall=.2)   # a low growl, more felt than heard
D.put(21, snap(), .42, .1, room=.5, hall=.12); k(21.5, .5); D.put(22, snap(), .36, .1, room=.5, hall=.15); chain(20.2, .35, .7); pad5(20, 24, (43, 50, 58), .5, ((0, 500), (.6, 420), (1, 120)), .1, .05); heart(23, .9)
F.put(0, whoosh(1.2*B, 2600, 180, .55, .9), .34, end=24, hall=.2); suck(24, 1.0, .5)

# 4. scared of what? --------------------------------------------------------------------------------------------------------------------------
for i, c in enumerate('scared of what?'): U.put(24.15+.11*i, tick(1.25 if c == ' ' or i in (0, 7, 10) else 1., i in (0, 7, 10)), .95, R.uniform(-.06, .06), room=.05)
sent(25.95, 1.); got(26.12, .5, 55)
for b, n, g in ((26.5, 74, .8), (27, 69, .8), (27.5, 62, 1.)): D.put(b, tick(1.6, 1), .9, room=.6, hall=.4); ping(b, n-12, .8*g, (-.3, 0, .3)[int((b-26.5)*2)], 1.8); U.put(b, fade(np.sin(phase(np.linspace(520, 90, int(.16*SR))))*np.exp(-T(.16)/.05), .001, .02), .16, hall=.3)
pad5(26.4, 31, (31, 38), .55, ((0, 80), (.6, 200), (1, 420)), 1.6, .04, .2)

# 5. somebody plugs it in ----------------------------------------------------------------------------------------------------------------------
heart(28, 1.1); F.put(28.05, breath(.62, 760), .13, hall=.12); heart(29.2, .9); heart(30.2, 1.); buzz(29, 31, .9)
F.put(29.1, shaped(1.6*B, lambda t: 700+300*np.sin(t*9), .8, .2, .2, lambda t: .4+.6*np.abs(np.sin(t*5.3))), .06, -.2, room=.4)
t = T(.24); clk = bp(noise(.24), 900, 8000, 1)*np.exp(-t/.0035)*2.2+np.where(t > .013, bp(noise(.24), 500, 5000, 1)*np.exp(-(t-.013)/.007), 0)*2+np.sin(phase(135+240*np.exp(-t/.006)))*np.exp(-t/.045)*1.3+reso(noise(.24), 2650, 14)*np.exp(-t/.02)*2.5
F.put(31, norm(fade(clk, .0002, .03)), .85, room=.35, hall=.25); hitb(31, .55, 42, .7, 9)
for q, g in ((0, 1.2), (.07, .9), (.16, .7), (.27, .4)): zap(31, .11, g, sec=q)
n = int(1.0*B*SR); u = np.linspace(0, 1, n); f = hz(19+48*u**1.5); M.put(31, fade(tvlp(motor(f, .15+.85*u**1.4, .8, 3, .9), 250+7500*u**2), .004, .0015), .62, hall=.08); rise(31.1, 32, 500, 11000, 1.0); suck(32, .85, .9)

# 6. the drop ---------------------------------------------------------------------------------------------------------------------------------
def bar(b, root, ks, sn=2., hats=1, g=1.):
    for q, d in ks: k(b+q, g); low(b+q, root if not isinstance(d, tuple) else d[1], d if not isinstance(d, tuple) else d[0], 1.*g)
    if sn is not None: s(b+sn, g)
    if hats:
        for i in range(8): h(b+i*.5, (.95 if i % 2 == 0 else .7)*g, .22 if i % 2 else -.12)
hitb(32, 1.25, 36, 1.2, 1, .35); F.put(32, crash(2.4), .22, hall=.2, w=9); bar(32, 31, ((0, 1.4), (1.5, .45), (3, (.45, 34)), (3.5, (.45, 33)))); D.put(32.75, KI(), .6)
stabm(32, Gm+(74,), 1.05, .8, 6200, .3); zap(32, .10, .8); zap(32, .08, .7, sec=.16*B+.0); ping(32.5, 86, .8)
lead(32, 34, [(32, 55), (32.02, 67), (33.5, 67), (33.6, 79)], [(32, .0), (32.03, 1.), (33, .8), (33.5, .7), (33.9, 1), (34, .0)], [(32, 5200), (32.6, 1900), (33.4, 1200), (34, 8000)], 1.05, 1., .6, .08, 1)
for b, n, g, p in ((34, 70, 1.05, -.45), (34.5, 74, 1., .45), (35, 79, .95, 0)): # one lamp, the other lamp, the strip
    F.put(b, norm(fade(clk, .0002, .03)), .42*g, p, room=.4, hall=.2); hitb(b, .55*g, 45, 1., 3); stabm(b, (n, n-12, n-5), .9*g, .42, 6800, .25); zap(b, .06, .6)
lead(35, 36, [(35, 74), (35.5, 70), (35.75, 72)], [(35, .9), (35.45, .8), (35.5, .0), (35.52, .9), (35.95, .8), (36, 0)], [(35, 5200), (35.5, 2600), (36, 5200)], .85, 1., .6, .06, 2)
roll(35.5, 36, 6, .5, 1.)
bar(36, 39, ((0, .7), (.75, .3), (1, (.9, 27)), (3, (.5, 34)))); lead(36, 37, [(36, 55), (36.05, 58), (36.9, 74)], [(36, .7), (36.9, 1.), (36.97, 0), (37, 0)], [(36, 1500), (36.9, 7600), (37, 7600)], 1.05, 1.1, .7, .8, 3); hitb(36, .55, 40, .9, 5)
hitb(37, .8, 40, 1.2, 6); ping(37, 91, 1.1, .1, 2.4); ping(37.06, 98, .6, -.3); F.put(37.08, whoosh(.42*B, 5200, 900, .2, .6), .20, hall=.2); F.put(37.5, breath(.20, 1500), .17, room=.3); lead(37, 38, [(37, 63), (37.5, 63)], [(37, .8), (37.3, .15), (37.95, .25), (38, 0)], [(37, 3500), (37.4, 500), (38, 900)], .8, .9, .5, .05, 4)
lead(38, 40, [(38, 75), (38.5, 74), (39, 70), (39.4, 67), (39.95, 55)], [(38, .8), (38.24, .4), (38.5, .8), (38.74, .4), (39, .8), (39.9, .9), (39.96, 0), (40, 0)], [(38, 2600), (38.5, 1500), (39, 900), (39.9, 9000), (40, 9000)], 1., 1., .65, .3, 5); swish(38.6, 1.4, 260, 6800, 1.3, 0, 0, .95); suck(40, 1., .9); stabm(38, Eb, .8, .5)
hitb(40, 1.0, 36, 1.1, 1, .3); F.put(40, crash(2.0), .16, w=9); bar(40, 36, ((0, 1.3), (1.5, .4), (2.75, .3), (3, (.4, 34)), (3.5, (.45, 31)))); D.put(40.75, KI(), .6)
lead(40, 44, [(40, 75), (41, 74), (42, 72), (43, 70), (43.5, 74)], [(x_, v) for i in range(16) for x_, v in ((40+i*.25+.001, .95 if i % 4 == 0 else .72), (40+i*.25+.17, .55), (40+i*.25+.215, .10))]+[(44, 0)], [(40, 5200), (41, 2600), (41.02, 5200), (42, 2400), (42.02, 5600), (43, 2600), (43.02, 6000), (44, 7000)], 1., 1., .6, .05, 6)
for b, ch in ((40, Cm), (42, Cm), (43, Gm)): stabm(b, ch, .75, .5, 4200)
for b, p in ((40.1, -.8), (41.2, .8), (42.3, .0)): got(b+.45, .8, 67, p*.4); swish(b+1.05, .62, 900, 3800, 1.0, p*.2, p*1., .75)
roll(43.5, 44, 8, .5, 1.1, -.5, .5)
bar(44, 38, ((0, .8), (.75, .3), (1.5, .4), (3, .22), (3.25, .22), (3.5, .22), (3.75, .22))); hitb(44, .8, 40, 1.1, 7); ping(44, 90, .9, -.2); stabm(44, D7, 1., .5, 5200)
swish(44.75, 1.35, 400, 4600, 1.9, -1, 1, .55); lead(44.9, 46, [(44.9, 62), (45.45, 69), (46, 60)], [(44.9, 0), (45.45, .85), (45.95, 0), (46, 0)], [(44.9, 500), (45.45, 5200), (46, 500)], .9, .9, .75, .5, 8)
lead(46, 48, [(46, 62), (46.5, 62), (47, 69), (47.5, 74)], [(x_, v) for i in range(4) for x_, v in ((46+i*.25+.002, .95), (46+i*.25+.16, .5), (46+i*.25+.20, .05))]+[(x_, v) for i in range(8) for x_, v in ((47+i*.125+.002, 1.), (47+i*.125+.08, .6), (47+i*.125+.105, .05))]+[(48, 0)], [(46, 2600), (47, 3600), (48, 9500)], 1.1, 1.3, .72, .04, 9)
for i in range(4): F.put(46+i*.25, shaped(.10, lambda t: 3200-9000*t, .7, .004, .04), .20, -.4+.27*i, room=.2)
for i in range(8): F.put(47+i*.125, shaped(.055, lambda t: 4200-9000*t, .7, .003, .02), .20, -.5+.14*i, room=.2)
# the shadow on the wall: the music hides behind the sofa too
hitb(48, .75, 34, .3, 8); low(48, 31, 1.7, .9); heart(49, 1.1); paws(48.1, 49.25, .25, 1.35, -.8, .5); chain(48.12, 1.1, 1.5, -.1, 60); F.put(49.5, whoosh(.22*B*2, 1500, 260, .4, .9), .26, .4, room=.3); F.put(49.68, thump(.35), .60, .4, room=.5, hall=.1); chain(49.66, .3, 1.4, .4, 26)
n = int(2*B*SR); M.put(48, fade(tvlp(motor(np.full(n, hz(55))*(1+.02*np.sin(PI2*3.1*np.arange(n)/SR)), 1, .7, 10), np.full(n, 420.)), .02, .02), .42, hall=.25); rise(49.2, 50, 400, 9000, .9); suck(50, .6, .7)
hitb(50, 1.05, 36, 1.1, 1, .3); F.put(50, crash(2.0), .15, w=9); paws(50, 52, .125, .85, -.9, .9, .6); paws(50.06, 52, .167, .7, .8, -.8, .5)
for q in (0, .5, 1, 1.5): k(50+q); low(50+q, 31 if q < 1 else 34, .45, .95)
s(50); s(51, .8); s(51.75, .55)
for i in range(16): h(50+i*.125, .9 if i % 2 == 0 else .55, -.3 if i % 4 < 2 else .3)
lead(50, 52, [(50, 67), (50.5, 70), (50.75, 72), (51, 74), (51.25, 72), (51.5, 70), (51.75, 74)], [(50, 1.), (50.45, .7), (50.5, .95), (50.95, .8), (51, 1.), (51.9, .9), (52, 0)], [(50, 5600), (51, 3000), (52, 7500)], 1.05, 1.1, .6, .05, 11); stabm(50, Gm, .9, .5); stabm(51, Gm+(70,), .8, .5)
# the thing itself
hitb(52, 1.25, 32, 1., 4, .4); k(52); low(52, 27, 1.9, 1.1); braam(52, (27, 39, 46, 51), 2.0, 1.15); heart(53.2, 1.2); n = int(2*B*SR); f = hz(43)*(1+.03*np.sin(PI2*2.3*np.arange(n)/SR)); M.put(52, fade(tvlp(motor(f, curve([(0, .2), (1.7, 1), (2, 1)], n), 1.1, 12), curve([(0, 300), (2, 1700)], n)), .05, .01), .40, hall=.1)
for q, c in ((52.6, 58), (53.1, 57), (53.6, 55)): ping(q, c+12, .5, .4 if c % 2 else -.4)
rise(53, 54, 260, 5200, .7); hitb(54, 1.2, 34, 1.3, 6, .35); k(54); s(54, 1.1); low(54, 27, 1.0, 1.1); braam(54, (27, 39, 51, 58, 63), 1.7, 1.1, 4200); F.put(54, crash(2.), .16, w=9)
lead(54, 56, [(54, 51), (54.05, 67), (55, 70), (55.9, 86)], [(54, .3), (54.05, 1.1), (55, .9), (55.97, 1.), (56, 0)], [(54, 4200), (54.8, 1500), (56, 10000)], 1.15, 1.5, .8, .12, 13); k(54.75); k(55); k(55.5); s(55.5, .6); low(55, 29, .45); low(55.5, 30, .45); rise(54.8, 56, 400, 11000, 1.1); suck(56, .8, .8)
for i in range(6): h(54.5+i*.25, .8, .2 if i % 2 else -.2)
# R. U. N.
for i in range(8):
    b = 56+i*.375; big = i in (0, 3, 5); hitb(b, 1.0 if big else .55, 38+i, 1.2, i+1, .12); k(b, 1. if big else .8); low(b, (31, 31, 34, 33, 33, 36, 38, 38)[i], .34, 1.); stabm(b, ((55, 62, 67, 74), (62, 67), (58, 65, 70), (57, 64, 69, 76), (64, 69), (60, 67, 72, 79), (62, 69, 74), (66, 74, 78))[i], 1.05 if big else .72, .26, 7000, .06)
for b in (57, 58): s(b, .9); hitb(b, .7, 40, 1.2, 2, .1)
for i in range(12): h(56+i*.25, .8, .25 if i % 2 else -.25)
for i in range(12): D.put(59+(1-(1-i/12)**1.5 if 0 else i/12), SN(), .16+.030*i, room=.12)
n = int(1.0*B*SR); u = np.linspace(0, 1, n); f = hz(62+36*u**1.25); M.put(59, fade(tvlp(motor(f, .55+.6*u, 1.2, 14), 2600+9000*u), .004, .002), .60); low(59, 38, .9, .9, 50); rise(59, 60, 600, 13000, 1.5); rise(58, 60, 300, 9000, .8); hitb(59, .8, 40, 1.2, 3, .1); k(59)

# 7. it was the small one ----------------------------------------------------------------------------------------------------------------------
def beepy(b, g=1.): t = T(.12); U.put(b, fade(np.sin(PI2*1864*t)+.25*np.sin(PI2*3728*t)+.10*np.sin(PI2*5592*t), .002, .012), .13*g, .15, room=.7, hall=.12)
n = int(14.0*B*SR); air = np.stack([lp(R.normal(size=n)*.35, 520) for _ in (0, 1)], 1); e = np.clip(np.arange(n)/SR/.9, 0, 1)*np.clip((n-np.arange(n))/SR/.004, 0, 1); F.put(60, air*e[:, None], .030)   # a quiet room in the morning
for b, f0, p, g in ((61.1, 3900, .75, .8), (61.32, 4300, .75, .6), (61.52, 3800, .75, .7), (64.9, 3300, -.8, .6), (65.1, 3700, -.8, .7), (68.4, 4100, .8, .55), (68.62, 3850, .8, .6), (70.3, 3400, -.7, .6), (71.35, 4200, .8, .5)): # somewhere outside, a bird that does not care
    t = T(.13); x = np.sin(phase(f0*(1+.10*np.sin(np.pi*t/.13)+.03*np.sin(PI2*31*t))))*np.sin(np.pi*t/.13)**1.5; F.put(b, lp(x, 5200), .016*g, p, room=.5, hall=.9)
beepy(62); F.put(62.9, shaped(.20, lambda t: 1100+900*t, .8, .06, .09), .050, .2, room=.5); F.put(63.72, shaped(.15, lambda t: 1200+900*t, .8, .05, .07), .045, .2, room=.5); chain(63.8, .2, .35, .2, 7)
F.put(64.5, shaped(.18, lambda t: 800+500*t, .8, .05, .08), .05, 0, room=.4); sent(65, .95); got(66.2, .35, 55)
for i in range(9): U.put(66.35+i*.13, tick(.55), .30, -.1, room=.3)   # he types slowly
got(67.5, 1.1, 55); F.put(67.75, breath(.34, 620), .06, room=.3); got(69.1, .9, 62, .25); got(69.22, .55, 67, -.3); got(69.36, .45, 70, .4)
beepy(72, 1.15); F.put(72.1, whoosh(.17, 900, 3200, .4, .7), .24, .2, room=.4); F.put(72.4, thump(.25), .34, .2, room=.5); chain(72.36, .25, .8, .2, 14)
# the name
hitb(74, .95, 34, .55, 2, .6); low(74, 31, 3.0, .8, 19); ping(74, 67, .9, 0, 3.0); ping(74, 62, .7, -.3, 3.0); ping(74, 55, .9, .3, 3.0); pad5(74, 80, (43, 50, 55, 62), .7, ((0, 900), (1, 150)), .02, 1.6, .6)
for b in (76, 78): U.put(b, tone(86, .10, .4), .040, .3, room=.5, hall=.4)

# ---------- mix ----------
def duckc(depth, rel):
    g = np.ones(N); t = np.arange(N)/SR
    for b, a in kicks: i = int(b*SR); e = min(N, i+int(rel*6*SR)); q = 1-depth*min(1, a)*np.exp(-(t[i:e]-b)/rel); g[i:e] = np.minimum(g[i:e], q)
    return g[:, None]
def wide(x, w): m, d = x.mean(1, keepdims=True), (x[:, :1]-x[:, 1:])/2; d = hp(d, 160, 1)*w; return np.concatenate([m+d, m-d], 1)
ROOM, HALL = ir(.9, .20, 260, 7500, .008, 4), ir(3.2, .85, 210, 6200, .022, 8)
def lufs(x):
    a = sg.sosfilt(np.vstack([sg.tf2sos([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), sg.tf2sos([1, -2, 1], [1, -1.99004745483398, .99007225036621])]), x, axis=0); w, st = int(.4*SR), int(.1*SR); p = np.array([(a[i:i+w]**2).mean(0).sum() for i in range(0, len(a)-w, st)]); l = -.691+10*np.log10(np.maximum(p, 1e-12)); q = p[l > -70]; q = q[-.691+10*np.log10(q) > -.691+10*np.log10(q.mean())-10]; return -.691+10*np.log10(q.mean()), l
drums = (D.b+verb(D.r, ROOM)*1.0+verb(D.h, HALL)*.8)*.80; drums += .22*hp(drums, 3000, 1); music = wide((M.b+verb(M.r, ROOM)*.8)*duckc(.62, .10)+verb(M.h, HALL)*1.25*duckc(.35, .16), 1.35)*1.75; l0 = L.b.mean(1); lo = lp(l0, 3800)[:, None]*np.ones((1, 2))*duckc(.45, .06)*.66; fx = F.b+verb(F.r, ROOM)+verb(F.h, HALL)*1.2; chat = U.b+verb(U.r, ROOM)*.8+verb(U.h, HALL)
parts = dict(drums=drums, music=music, low=lo, fx=fx, chat=chat*1.15); mix = hp(sum(parts.values()), 27, 2)
# the quiet parts are quiet, but not on a phone in a bus: a gentle lift where only small sounds play
lift = np.interp(np.arange(N)/SR/B, [0, 11.9, 12, 23.9, 24, 28, 29, 30.9, 31, 31.4, 31.95, 32, 36, 44, 55.9, 56, 59.9, 60, 73.9, 74, 80], [1.05, 1.05, 1.0, 1.0, 1.15, 1.1, .74, .66, .74, .60, .58, 1.32, 1.20, 1.10, 1.02, .90, .84, 1.25, 1.25, 1.1, 1.1])[:, None]; mix = mix*lift; mix = np.tanh(mix*.9)/.9*.55+mix*.45
for _ in range(4): g = 10**((float(sys.argv[1]) if len(sys.argv) > 1 else -12.)/20-lufs(limiter(mix))[0]/20); mix = mix*min(g, 6)
out = limiter(mix, .87); out[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]; L_, cu = lufs(out); print('loudness', round(L_, 2), 'LUFS, peak', round(20*np.log10(np.abs(out).max()), 2), 'dB, limiter works', round(float(np.mean(np.abs(out-mix).max(1) > .02)*100), 1), '% of the time')
print('every beat 24-62:', ' '.join(f'{b}:{np.max(cu[int(b*B*10):max(int(b*B*10)+1, int((b+1)*B*10))]):.0f}' for b in range(24, 62)))
print('loudness every 4 beats:', ' '.join(f'{b}:{np.max(cu[int(b*B*10):int((b+4)*B*10)]):.0f}' for b in range(0, 80, 4)))
for n_, x in parts.items(): print(n_.ljust(6), ' '.join(f'{20*np.log10(max(1e-6, np.sqrt((x[int(b*B*SR):int((b+4)*B*SR)]**2).mean()))):.0f}' for b in range(0, 80, 4)))
from scipy.io import wavfile
wavfile.write(OUT+'mix.wav', SR, (np.clip(out[:int(END*SR)], -1, 1)*32767).astype(np.int16)); print('ok')
