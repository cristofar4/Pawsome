#!/bin/bash
# final.sh fmt : join the chunks, then make the two files (full quality, and the light one for the page), the short loop and the poster
f=$1; cd "$(dirname "$0")/out" || exit; mkdir -p done; S=mix.wav
python3 - $f <<'PY'
import os, sys
f=sys.argv[1]; L=[]
for i in range(0,2057,30):
    x='%05d.mkv'%i
    d=next((f'{f}{k}/'+x for k in (4,3,2,1) if os.path.exists(f'{f}{k}/'+x)), None)
    if d: L.append(d)
    else: print('MISSING',x)
open(f'film-{f}.txt','w').write(''.join("file '%s'\n"%x for x in L)); print(len(L),'chunks')
PY
C="setparams=range=tv,scale=in_range=tv:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p"; T="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
if [ $f = p ]; then N=PAWSOME-edit-vertical; W=720:1280; LW=540:960; PW=720; else N=PAWSOME-edit-wide; W=1280:720; LW=960:540; PW=1280; fi
ffmpeg -y -v error -f concat -safe 0 -i film-$f.txt -i ../audio/$S -vf "$C" $T -c:v libx264 -preset superfast -crf 8 -g 30 -c:a pcm_s16le -shortest film-$f-mid.mkv && echo joined
(ffmpeg -y -v error -i film-$f-mid.mkv -c:v libx264 -preset medium -profile:v high -x264-params aq-mode=3 -crf 18 -maxrate 14M -bufsize 24M -g 60 $T -c:a aac -b:a 256k -movflags +faststart -metadata title="Who's scared? A PAWSOME edit" done/$N.mp4 && echo full) &
(ffmpeg -y -v error -i film-$f-mid.mkv -vf "hqdn3d=1.2:1.2:3:3,scale=$W:flags=lanczos" -c:v libx264 -preset slow -profile:v high -x264-params aq-mode=3 -crf 25 -maxrate 2600k -bufsize 3600k -g 60 -keyint_min 30 $T -c:a aac -b:a 128k -movflags +faststart done/scared-$f.mp4 && echo web) &
wait
ffmpeg -y -v error -ss 13.7143 -t 6.8571 -i film-$f-mid.mkv -an -vf "hqdn3d=1.2:1.2:3:3,scale=$LW:flags=lanczos" -c:v libx264 -preset slow -profile:v high -x264-params aq-mode=3 -crf 27 -maxrate 1700k -bufsize 2400k -g 60 $T -movflags +faststart done/loop-$f.mp4 && echo loop
ffmpeg -y -v error -ss 14.36 -i film-$f-mid.mkv -frames:v 1 -vf "scale=$PW:-2:flags=lanczos" -update 1 done/scared-$f.png && python3 -c "from PIL import Image; Image.open('done/scared-$f.png').convert('RGB').save('done/scared-$f.webp',quality=80,method=6)"
ls -la done
