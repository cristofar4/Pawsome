# python3 -I synccheck.py film.mp4 : do the loud moments of the sound and the bright moments of the picture fall on the same frame?
import sys, subprocess, numpy as np
f = sys.argv[1]; FPS = 60; B = 60/140
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=48:48,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
V = np.frombuffer(v, np.uint8).reshape(-1, 48*48).astype(float); d = np.abs(np.diff(V, axis=0)).mean(1); d = np.concatenate([[0], d])
a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True).stdout
A = np.frombuffer(a, np.int16).astype(float)/32768; h = 800; n = len(A)//h; e = np.sqrt((A[:n*h].reshape(n, h)**2).mean(1)); db = 20*np.log10(np.maximum(e, 1e-5)); o = np.concatenate([[0], np.maximum(0, np.diff(db))])
print('frames', len(V), 'sound', round(len(A)/48000, 3), 's, picture', round(len(V)/FPS, 3), 's')
for b in [12, 14, 16, 18, 20, 31, 32, 34, 36, 37, 38, 40, 44, 45, 46, 48, 50, 52, 56, 60, 62, 74]:
    i = b*B*FPS; r = range(max(1, int(i)-4), min(len(V), int(i)+6)); pv = max(r, key=lambda k: d[k]); pa = max(range(max(1, int(i)-4), min(n, int(i)+6)), key=lambda k: o[k]); print(f'beat {b:>2} = frame {i:7.1f}   picture changes at {pv} ({d[pv]:.0f})   sound jumps at {pa} ({o[pa]:.0f} dB)   apart {pa-pv:+d}')
