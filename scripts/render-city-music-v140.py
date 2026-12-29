"""Original Lux City ambient theme, manually arranged; no borrowed audio or melody.
Render locally: python scripts/render-city-music-v140.py /tmp/lux-city.wav
"""
import sys, wave, numpy as np
sr=24000;beat=.625;bars=16;N=int(sr*beat*4*bars);out=np.zeros(N);tau=2*np.pi
rng=np.random.default_rng(140)
# Soft electric-piano harmony: Dmaj9, F#m7, G6, A(add9), Bm7, Em9 variations.
chords=[[50,57,61,64,69],[54,57,61,64,68],[55,59,62,64,69],[45,52,59,61,64],[47,54,57,62,66],[52,55,59,62,66],[50,57,61,64,69],[45,52,57,62,66],[50,57,61,64,69],[54,57,61,64,69],[55,62,66,69,71],[45,52,59,61,64],[47,54,57,62,66],[52,55,59,62,69],[55,59,62,66,69],[50,57,61,64,66]]
# Original sparse high notes, floating over the accompaniment instead of a hook.
lead=[[(.75,76),(2.5,73)],[(1.5,71)],[(.5,74),(2.75,78)],[(1.25,76)],[(.75,73),(3,69)],[(1.75,71)],[(.5,76),(2.5,81)],[(2,78)],[(.75,73),(2.75,76)],[(1.5,69)],[(.5,74),(2.75,78)],[(1.25,76)],[(1,74),(3,71)],[(2,69)],[(.75,73),(2.75,78)],[(1.5,76),(3,69)]]
def hz(n):return 440*2**((n-69)/12)
def put(start,signal):
 i=int(round(start*sr));ids=(np.arange(len(signal))+i)%N;np.add.at(out,ids,signal)
def key(n,start,dur,amp,timbre='key'):
 t=np.arange(int(dur*sr))/sr;f=hz(n)
 if timbre=='pad':env=np.sin(np.pi*np.minimum(1,t/.35)/2)**2*np.minimum(1,(dur-t)/.55);sig=np.sin(tau*f*t)+.13*np.sin(tau*f*2*t+.45)+.06*np.sin(tau*f*3*t)
 elif timbre=='bass':env=(1-np.exp(-t*40))*np.exp(-t*1.6)*np.minimum(1,(dur-t)/.09);sig=np.sin(tau*f*t)+.16*np.sin(tau*f*2*t)
 else:
  env=(1-np.exp(-t*80))*np.exp(-t*2.7)*np.minimum(1,(dur-t)/.13);sig=np.sin(tau*f*t+.58*np.exp(-t*4)*np.sin(tau*f*2*t))+.15*np.sin(tau*f*2*t)*np.exp(-t*4)
 put(start,amp*env*sig)
for i,c in enumerate(chords):
 t=i*4*beat
 for n in c[1:]:key(n,t,2.7,.015,'pad')
 for b in (0,2.5):key(c[0]-12,t+b*beat,1.3,.065,'bass')
 for b,n in zip((0,.75,1.5,2.5,3.25),[c[2],c[3],c[1],c[4],c[3]]):key(n,t+b*beat,1.65,.043)
 for b,n in lead[i]:key(n,t+b*beat,1.45,.026)
 for b in (1,3):
  q=np.arange(int(.115*sr))/sr;noise=rng.normal(0,1,len(q));noise=np.convolve(noise,[.25,.5,.25],mode='same');put(t+b*beat,.012*noise*np.exp(-q*43))
 # soft bass drum with no harsh transients
 for b in (0,2):
  q=np.arange(int(.2*sr))/sr;put(t+b*beat,.022*np.sin(tau*(50*q+2*(1-np.exp(-q*20))))*np.exp(-q*22))
# Subtle wrap-around room reflections, keeping the loop continuous.
base=out.copy();out+=.15*np.roll(base,int(.11*sr))+.10*np.roll(base,int(.218*sr))+.05*np.roll(base,int(.337*sr));out=np.tanh(out*2.8)*.72
pcm=np.clip(out,-1,1);print(float(np.sqrt(np.mean(pcm**2))),float(np.max(np.abs(pcm))),N/sr)
with wave.open(sys.argv[1],'wb') as w:w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes((pcm*32767).astype('<i2').tobytes())
