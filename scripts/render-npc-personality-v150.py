"""Own fictional NPC voice lines. Use the separately installed CC0 Thorsten Piper model locally."""
import argparse,io,json,subprocess,wave
from pathlib import Path
import numpy as np
from piper import PiperVoice,SynthesisConfig
p=argparse.ArgumentParser();p.add_argument('--model',required=True);p.add_argument('--index',required=True);p.add_argument('--root',default='.');args=p.parse_args();root=Path(args.root).resolve()
lines=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./npc-personality-v115150.js').lines))"],cwd=root,text=True));voice=PiperVoice.load(args.model);rate=voice.config.sample_rate;index={};
for bi in range(2):
 parts=[];cursor=0
 for line in lines[bi*15:(bi+1)*15]:
  out=io.BytesIO();style=line['style'] if line['style'] is not None else (int(line['key'][-2:])%4)
  with wave.open(out,'wb') as wav:voice.synthesize_wav(line['text'],wav,SynthesisConfig(length_scale=[.95,1.05,.99,1.02][style],noise_scale=.62,noise_w_scale=.72,sentence_silence=.10))
  out.seek(0)
  with wave.open(out,'rb') as wav:a=np.frombuffer(wav.readframes(wav.getnframes()),dtype='<i2').astype(np.float32)/32768
  nz=np.flatnonzero(np.abs(a)>.008);lo=max(0,int(nz[0]-.055*rate));hi=min(len(a),int(nz[-1]+.07*rate)+1);a=a[lo:hi];a*=.76/max(.01,float(np.max(np.abs(a))));fade=min(int(rate*.009),len(a)//2);a[:fade]*=np.linspace(0,1,fade);a[-fade:]*=np.linspace(1,0,fade);pcm=(a*32767).astype('<i2');index[line['key']]=[bi,round(cursor/rate,6),round(len(pcm)/rate,6)];parts.append(pcm);silence=np.zeros(round(.14*rate),dtype='<i2');parts.append(silence);cursor+=len(pcm)+len(silence);print(line['key'],len(pcm)/rate,line['text'],flush=True)
 bank=np.concatenate(parts);path=root/'assets/audio'/f'city-npc-personality-v150-{bi}.mp3';subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','48k','-ac','1',str(path)],input=bank.tobytes(),check=True)
Path(args.index).write_text(json.dumps(index,ensure_ascii=False,separators=(',',':')))
