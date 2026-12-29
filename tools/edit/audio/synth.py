# the instruments of the film. everything is made here from sines and noise, 48 kHz
import numpy as np, scipy.signal as sg
SR = 48000; rng = np.random.default_rng(11); PI2 = 2*np.pi
T = lambda d: np.arange(int(d*SR))/SR
hz = lambda n: 440*2**((n-69)/12)
def norm(x, v=1.): m = np.abs(x).max(); return x*(v/m) if m > 0 else x
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, min(f, SR*.49), 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, a, b, o=2): return sg.sosfilt(sg.butter(o, [a, min(b, SR*.49)], 'band', fs=SR, output='sos'), x, axis=0)
def reso(x, f, q): b, a = sg.iirpeak(f, q, fs=SR); return sg.lfilter(b, a, x)
def fade(x, a=.002, b=.01):
    n = len(x); i, j = min(n, int(a*SR)), min(n, int(b*SR)); x = x.copy()
    if i: x[:i] *= np.linspace(0, 1, i) if x.ndim == 1 else np.linspace(0, 1, i)[:, None]
    if j: x[-j:] *= np.linspace(1, 0, j) if x.ndim == 1 else np.linspace(1, 0, j)[:, None]
    return x
noise = lambda d: rng.normal(size=int(d*SR))*.35
def phase(f): return PI2*np.cumsum(f)/SR
def add(f0, d, amps, detune=0., ph=None):
    """many sines: f0 number or curve, amps(k, t, f) -> loudness of partial k over time"""
    t = T(d); f = np.broadcast_to(np.asarray(f0, float), t.shape); p = phase(f*(2**(detune/1200))); out = np.zeros_like(t)
    top = f.max(); k = 1
    while k*top < 18000 and k < 90:
        a = amps(k, t, f)
        if a is None: break
        out += a*np.sin(k*p+(0 if ph is None else ph*k*k)); k += 1
    return out
def shaped(d, fc, bw, a=.01, r=.05, amp=None, color=0.):
    """noise whose colour moves: fc(t) hz, bw in octaves"""
    n = int(d*SR); f, tt, Z = sg.stft(rng.normal(size=n+4096), SR, nperseg=1024, noverlap=768); c = fc(np.clip(tt, 0, d)); w = bw(np.clip(tt, 0, d)) if callable(bw) else np.full_like(tt, bw)
    G = np.exp(-.5*(np.log2(np.maximum(f, 20)[:, None]/c[None])/w[None])**2)*(np.maximum(f, 20)[:, None]/1000)**color; _, x = sg.istft(Z*G, SR, nperseg=1024, noverlap=768); x = x[:n]
    t = T(d)[:n]; e = np.clip(t/a, 0, 1)*np.clip((d-t)/r, 0, 1); x = x*e*(amp(t) if amp else 1); return norm(x)
def pan(x, p=0., w=0.):
    """mono to stereo. p -1..1, w = haas width in ms"""
    if x.ndim == 2: return x
    l, r = np.cos((p+1)*np.pi/4)*1.4142, np.sin((p+1)*np.pi/4)*1.4142; y = np.stack([x*l, x*r], 1)
    if w: k = int(w*SR/1000); y[k:, 1] = y[k:, 1]*.6+x[:-k]*r*.4 if k < len(x) else y[k:, 1]
    return y
def pitch(x, k):
    """play faster (k>1) or slower, like a tape"""
    n = int(len(x)/k); return np.interp(np.arange(n)*k, np.arange(len(x)), x)

# ---------- drums ----------
def kick(d=.40, f0=150, f1=49, dec=.17, click=.5):
    t = T(d); f = f1+(f0-f1)*np.exp(-t/.040)+700*np.exp(-t/.0035); s = np.sin(phase(f))*np.exp(-t/dec)*(1-np.exp(-t/.0006)); s = np.tanh(s*2.2)/np.tanh(2.2); c = hp(noise(d), 3500)*np.exp(-t/.0035)*click; return fade(s+c, 0, .03)
def clap(d=.32):
    t = T(d); e = sum(np.where(t >= o, np.exp(-(t-o)/.0045), 0)*g for o, g in ((0, .8), (.0105, .7), (.021, .9)))+np.where(t >= .030, np.exp(-(t-.030)/.060), 0); x = bp(noise(d), 950, 5200, 1)*e; return norm(fade(x+bp(noise(d), 1700, 2400)*e*.8, 0, .03))
def snap(d=.18):
    t = T(d); x = bp(noise(d), 1500, 4200)*np.exp(-t/.010)+np.sin(PI2*2450*t)*np.exp(-t/.012)*.35+reso(noise(d), 1850, 9)*np.exp(-t/.028)*3; return norm(fade(x, 0, .02))
def hat(d=.05, dec=.014, f=7800):
    t = T(d); m = sum(np.sign(np.sin(PI2*q*t+i)) for i, q in enumerate((2051, 3079, 3691, 4133, 5417, 6237)))*.12; return norm(fade(hp(m+noise(d)*1.6, f, 4)*np.exp(-t/dec), 0, .01))
def shaker(d=.09): t = T(d); return norm(hp(noise(d), 5200, 2)*np.exp(-((t-.026)/.017)**2))
def snare(d=.22): t = T(d); return norm(fade(np.sin(phase(190+120*np.exp(-t/.012)))*np.exp(-t/.055)*.9+bp(noise(d), 1200, 9000, 1)*np.exp(-t/.075)*1.5, 0, .03))
def crash(d=2.2): t = T(d); m = sum(np.sin(PI2*q*t+np.sin(PI2*q*.41*t)*2.1) for q in (3217, 4093, 5211, 6421, 7919, 9371))*.10; return norm(fade(hp(noise(d)*1.6+m, 4200, 2)*(np.exp(-t/.55)*.8+np.exp(-t/.06)*.5), 0, .3))
def boom(d=1.1, f=43): t = T(d); return norm(fade(np.tanh(np.sin(phase(f+75*np.exp(-t/.05)))*np.exp(-t/.34)*1.8)+lp(noise(d), 260)*np.exp(-t/.14)*1.4, 0, .1))
def conga(f=220, d=.22): t = T(d); return norm(fade(np.sin(phase(f*(1+.35*np.exp(-t/.012))))*np.exp(-t/.07)+bp(noise(d), 900, 3000)*np.exp(-t/.006)*.6, 0, .02))

# ---------- notes ----------
def bass(n, d=.22, cut=1100, dec=.10, drive=1.5, sub=.7):
    f0 = hz(n); fc = lambda t: 130+cut*np.exp(-t/dec); x = add(f0, d, lambda k, t, f: (1/k)*(1 if k % 2 else .75)/np.sqrt(1+(k*f/fc(t))**6), ph=.02); t = T(d); x += np.sin(PI2*f0*t)*sub; x = np.tanh(x*drive*.8); return norm(fade(x*np.minimum(1, np.exp(-(t-d*.62)/.05)), .002, .012))
def stab(notes, d=.30, cut=5200, dec=.13, wide=11, bright=1.):
    """a chord of detuned saws behind a closing filter, stereo"""
    L, R = 0, 0; fc = lambda t: 320+cut*np.exp(-t/dec)
    for i, n in enumerate(notes):
        for j, c in enumerate((-1, -.35, .4, 1)): x = add(hz(n), d, lambda k, t, f: None if k > 46 else (1/k)/np.sqrt(1+(k*f/fc(t))**4), detune=c*wide+i*1.3, ph=.13*j+.37*i); g = .5+.5*c*(.8 if i % 2 else -.8); L = L+x*np.sqrt(1-g); R = R+x*np.sqrt(g)
    y = np.stack([L, R], 1); y = hp(y, 150); return norm(fade(y*bright, .003, .05))
def keys(n, d=.7, bright=1., dec=.45):
    """electric piano"""
    t = T(d); f = hz(n); m = np.sin(PI2*f*14*t)*np.exp(-t/.035)*.14*bright+np.sin(PI2*f*t)*np.exp(-t/(dec*.6))*1.1*bright; x = np.sin(PI2*f*t+m)*np.exp(-t/dec)+.22*np.sin(PI2*2*f*t)*np.exp(-t/.12); return fade(x*.7, .002, .06)
def mallet(n, d=.5, hard=1.):
    """marimba, with the knock of the stick"""
    t = T(d); f = hz(n); s = min(1., (60/ n)**1.5)*.26; x = np.sin(PI2*f*t)*np.exp(-t/s)+.34*hard*np.sin(PI2*3.93*f*t)*np.exp(-t/(s*.20))+.13*hard*np.sin(PI2*9.2*f*t)*np.exp(-t/(s*.07)); return norm(fade(x+bp(noise(d), 1200, 5000)*np.exp(-t/.003)*.5, 0, .03))
def pluck(n, d=.30, cut=2600): f0 = hz(n); fc = lambda t: 300+cut*np.exp(-t/.05); t = T(d); return norm(fade(add(f0, d, lambda k, t, f: (np.sin(k*np.pi*.21)/k)/np.sqrt(1+(k*f/fc(t))**4))*np.exp(-t/.11), .001, .03))
def bell(n, d=1.6): t = T(d); f = hz(n); return norm(fade(sum(a*np.sin(PI2*f*r*t)*np.exp(-t/e) for r, a, e in ((1, 1, .7), (2.0, .5, .45), (3.01, .35, .28), (4.17, .22, .16), (5.43, .14, .09))), .001, .2))
def pad(notes, d, cut=1500, a=.5, r=.8):
    L, R = 0, 0; t = T(d); lf = lambda t: cut*(1+.25*np.sin(PI2*.23*t))
    for i, n in enumerate(notes):
        for j, c in enumerate((-8, 0, 9)): x = add(hz(n)*(1+.0012*np.sin(PI2*(.7+.13*i+.21*j)*t)), d, lambda k, t, f: None if k > 24 else (1/k)/np.sqrt(1+(k*f/lf(t))**4), detune=c, ph=.4*j+.7*i); g = (.2, .5, .8)[j]; L = L+x*np.sqrt(1-g); R = R+x*np.sqrt(g)
    y = np.stack([L, R], 1)*(np.clip(t/a, 0, 1)**1.4*np.clip((d-t)/r, 0, 1))[:, None]; return norm(hp(y, 130))
def squeak(n, d=.20, bend=.30, air=.25):
    """the rubber toy. up fast, a flutter, down when it lets go"""
    t = T(d); u = t/d; f = hz(n)*(1-bend*np.exp(-t/.016))*(1-.22*np.clip((u-.80)/.2, 0, 1)**2)*(1+.007*np.sin(PI2*31*t)); fm = lambda k, f: np.exp(-((k*f-3000)/1500)**2)+.55*np.exp(-((k*f-1500)/700)**2)+.12
    x = add(f, d, lambda k, t, f: None if k > 12 else fm(k, f)/k**.55)*(.8+.2*np.sin(PI2*47*t)); e = np.clip(t/.008, 0, 1)*np.clip((d-t)/.03, 0, 1); return norm((norm(x)+bp(noise(d), 2500, 9000)*air)*e)

# ---------- the ball, and everything it hits ----------
def pok(n=74, d=.20, felt=.6):
    t = T(d); f = hz(n); x = np.sin(phase(f*(1+.55*np.exp(-t/.007))))*np.exp(-t/.034)+.5*np.sin(phase(f*.5*(1+.8*np.exp(-t/.010))))*np.exp(-t/.05)+.3*np.sin(PI2*f*2.76*t)*np.exp(-t/.012); return norm(fade(x+bp(noise(d), 900, 3600)*np.exp(-t/.0045)*felt*2.4, 0, .02))
def pop(f0=300, f1=950, d=.085): t = T(d); return norm(fade(np.sin(phase(f0+(f1-f0)*(t/d)**.6))*np.sin(np.pi*np.clip(t/d, 0, 1)**.45)*np.exp(-t/.05), .001, .01))
def bonk(d=.30): t = T(d); return norm(fade(np.sin(phase(300*(1+.8*np.exp(-t/.010))))*np.exp(-t/.05)+.7*np.sin(PI2*742*t)*np.exp(-t/.030)+.35*np.sin(PI2*1190*t)*np.exp(-t/.018)+bp(noise(d), 700, 2500)*np.exp(-t/.004)*1.4, 0, .02))
def boing(d=.55, f=150): t = T(d); return norm(fade(add(f*(1+.55*np.sin(PI2*11*t)*np.exp(-t/.22)+.5*t/d), d, lambda k, t, f: None if k > 14 else np.exp(-t*(3+k*.9))/k**.7), .001, .05))
def whoosh(d=.5, f0=350, f1=2600, peak=.6, bw=.75, down=.35):
    fc = lambda t: np.where(t < d*peak, f0*(f1/f0)**np.clip(t/(d*peak), 0, 1), f1*(1-down*np.clip((t-d*peak)/(d*(1-peak)), 0, 1))); return shaped(d, fc, bw, .001, .001, lambda t: np.where(t < d*peak, (t/(d*peak))**2.2, np.maximum(0, 1-(t-d*peak)/(d*(1-peak)))**1.8))
def riser(d=1., f0=300, f1=7000, bw=.6): return shaped(d, lambda t: f0*(f1/f0)**(t/d), bw, .02, .006, lambda t: (t/d)**2.4)
def slurp(d=.55):
    x = shaped(d, lambda t: 480+2300*np.clip(t/d, 0, 1)**1.6, .34, .03, .05, lambda t: .35+.65*np.abs(np.sin(PI2*(9+13*t/d)*t))**1.5); y = shaped(d, lambda t: 1300+3200*(t/d)**2, .22, .04, .04, lambda t: np.abs(np.sin(PI2*(14+17*t/d)*t+1))**2); t = T(d)[:len(x)]; return norm(x+.55*y+.35*np.sin(phase(230+620*(t/d)**2))*np.sin(np.pi*t/d))
def sniff(d=.13): return shaped(d, lambda t: 2300+1700*t/d, .55, .012, .05, lambda t: np.exp(-t/.06))
def crunch(d=.24, wet=0.):
    x = np.zeros(int(d*SR)); t = T(d)
    for i in range(26): p = int((i/26)**1.3*len(x)*.86+rng.integers(0, 260)); g = noise(.02)*np.exp(-T(.02)/.0022); q = reso(g, rng.uniform(1100, 5200), 3)*rng.uniform(.3, 1)*np.exp(-p/SR/.12); e = min(len(x), p+len(q)); x[p:e] += q[:e-p]
    if wet: x = norm(x)*(1-wet)+wet*shaped(d, lambda t: 700+1500*np.sin(np.pi*t/d), .5, .004, .05, lambda t: np.abs(np.sin(PI2*21*t)))[:len(x)]
    return norm(fade(x, 0, .02))
def splat(d=.40): t = T(d); return norm(fade(lp(noise(d), 900)*np.exp(-t/.05)*2+np.sin(phase(230*np.exp(-t/.05)+70))*np.exp(-t/.06)+shaped(d, lambda t: 1900*np.exp(-t/.16)+260, .5, .01, .08, lambda t: np.abs(np.sin(PI2*17*t+.7))*np.exp(-t/.13))[:len(t)]*.8, 0, .04))
def buzzer(d=.26, n=44): t = T(d); return norm(fade(lp(sum(np.sign(np.sin(PI2*hz(n)*r*t)) for r in (1, 1.012, 1.498)), 1900)*(.8+.2*np.sign(np.sin(PI2*30*t))), .002, .02))
def thump(d=.35): t = T(d); return norm(fade(np.sin(phase(58+95*np.exp(-t/.018)))*np.exp(-t/.085)+lp(noise(d), 700)*np.exp(-t/.02)*1.2, 0, .04))
def scratch(d=.22): t = T(d); u = t/d; f = 420*np.abs(np.sin(PI2*1.5*u))**.7+60; return norm(shaped(d, lambda t: 500+2600*np.abs(np.sin(PI2*1.5*np.clip(t/d, 0, 1)))**.8, .45, .003, .012)[:len(t)]+.6*np.sign(np.sin(phase(f)))*.4)
def snore(d=1.05):
    t = T(d); u = t/d; r = 30+7*u; x = bp(noise(d)+.5*np.sign(np.sin(phase(r))), 130, 620)*(np.maximum(0, np.sin(phase(r)))**3*1.4+.15)*np.sin(np.pi*u**.8)**1.3; return norm(reso(x, 330, 3)+reso(x, 780, 4)*.5)
def breath(d=.35, f=900): return shaped(d, lambda t: f*(1+.8*t/d), .8, .06, .10, lambda t: np.sin(np.pi*np.clip(t/d, 0, 1))**1.2)

# ---------- voices ----------
def voice(f, d, form, rough=0., breathe=.06, amp=None, jaw=None):
    """a throat (pulses at f(t)) through a mouth. form: [(hz or curve, width hz, gain)]"""
    t = T(d); fv = np.broadcast_to(np.asarray(f, float), t.shape)*(1+.010*lp(rng.normal(size=len(t)), 30)*12*(1+rough)); jit = 1+rough*.55*np.sin(phase(fv*.5)+.6)+rough*.45*lp(rng.normal(size=len(t)), 190)*6
    F = [(np.broadcast_to(np.asarray(a, float), t.shape), b, g) for a, b, g in form]
    def am(k, t, _):
        if k > 60: return None
        q = k*fv; return sum(g*np.exp(-.5*((q-a)/b)**2) for a, b, g in F)+.05/k
    x = add(fv, d, am, ph=.05)*jit; n = noise(d); y = norm(x)+breathe*sum(norm(bp(n, max(80, float(np.mean(a))-b), float(np.mean(a))+b, 1))*g for a, b, g in F); return norm(y*(amp(t) if amp is not None else 1))
def bark(f=330, d=.17, size=1., rough=.55, hard=2.2):
    t = T(d); u = t/d; c = f*(.70+.62*np.sin(np.pi*np.clip(u*1.12, 0, 1)**.55)-.25*u); o = np.sin(np.pi*np.clip(u, 0, 1)**.6)
    x = voice(c, d, [((520+520*o)/size, 210/size, 1.), ((1250+650*o)/size, 260/size, .75), (2750/size, 420/size, .40), (3900/size, 600/size, .16)], rough, .30, lambda t: np.clip(t/.007, 0, 1)*np.exp(-np.maximum(0, t-d*.42)/(d*.17)))
    k = np.tanh(x*hard)/np.tanh(hard); a = hp(noise(d), 1500)*np.exp(-t/.010)*.35; return norm(fade(k+a, 0, .012))
def howl(f=390, d=.5):
    t = T(d); u = t/d; c = f*(.72+.36*np.clip(u/.28, 0, 1)**.7-.10*np.clip((u-.75)/.25, 0, 1))*(1+.012*np.sin(PI2*6*t)); return voice(c, d, [(560+260*u, 190, 1.), (980+120*u, 230, .55), (2500, 400, .12)], .06, .10, lambda t: np.clip(t/.03, 0, 1)*np.clip((d-t)/.09, 0, 1))
def scream(d=1., f=740):
    t = T(d); c = f*(.80+.20*np.clip(t/.05, 0, 1)+.10*np.sin(PI2*7.5*t)*np.clip(t/.25, 0, 1)*.5+.05*t/d); x = voice(c, d, [(1020, 260, 1.), (1520, 300, .9), (2900, 480, .7), (4100, 700, .35)], .5, .35); return norm(np.tanh(x*3.2))*np.clip(t/.012, 0, 1)*np.clip((d-t)/.03, 0, 1)
def guitar(n, d=.5, mute=False):
    t = T(d); x = sum(add(hz(n+i), d, lambda k, t, f: None if k > 40 else np.exp(-t*(.6+k*.06)*(9 if mute else 1))/k, detune=q, ph=.3*k0) for k0, (i, q) in enumerate(((0, -5), (0, 6), (7, 2), (12, -3)))); x = np.tanh(norm(x)*9)+.3*np.tanh(norm(x)*30); return norm(fade(lp(hp(x, 95), 4300, 3), .001, .02))

# ---------- room and master ----------
def ir(d=1.4, dec=.32, lo=220, hi=6500, pre=.012, seed=3):
    r = np.random.default_rng(seed); n = int(d*SR); t = np.arange(n)/SR; y = np.stack([lp(hp(r.normal(size=n), lo), hi)*np.exp(-t/dec) for _ in range(2)], 1); y /= np.sqrt((y**2).sum()); return np.concatenate([np.zeros((int(pre*SR), 2)), y])
def verb(x, i): return np.stack([sg.fftconvolve(x[:, c], i[:, c])[:len(x)] for c in (0, 1)], 1)
def limiter(x, ceil=.89, look=.004, rel=.09):
    up = sg.resample_poly(x, 2, 1, axis=0); a = np.abs(up).max(1).reshape(-1, 2).max(1)[:len(x)]; g = np.minimum(1, ceil/np.maximum(a, 1e-9)); n = int(look*SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(g, 2*n+1); k = np.exp(-1/(rel*SR)); o = np.empty_like(g); c = 1.
    for i, v in enumerate(g): c = v if v < c else min(v, 1-(1-c)*k) if v >= c else c; o[i] = c
    return x*uniform_filter1d(o, n)[:, None]
