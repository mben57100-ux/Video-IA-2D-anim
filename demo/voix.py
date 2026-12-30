"""Voix provisoires (Piper, hors ligne) + enveloppes de bouche. usage: python3 voix.py dossier_modeles
Pour utiliser ElevenLabs : remplacer voix/00.wav, 01.wav... puis relancer avec --env seulement."""
import sys,json,re,subprocess,wave,os
import numpy as np
D=sys.argv[1];only_env='--env' in sys.argv;os.makedirs('voix',exist_ok=True)
L=json.load(open('lines.json'));SR=48000
#            modele, speaker, length_scale, noise, noise_w, filtre
P={'N':('fr_FR-upmc-medium',1,1.12,.5,.4,'highpass=f=90,acompressor=threshold=-20dB:ratio=3,aecho=.9:.5:38:.12'),
   'I':('fr_FR-tom-medium',None,1.12,.45,.6,'asetrate=44100*.95,aresample=48000,atempo=1.0,highpass=f=80,equalizer=f=180:t=q:w=1:g=3'),
   'C':('fr_FR-upmc-medium',1,1.45,.5,.4,None)}
def run(*a):subprocess.run(a,check=True)
E=[]
for i,l in enumerate(L):
    f=f'voix/{i:02d}.wav'
    if not only_env:
        m,sp,ls,n,nw,flt=P[l['who']];t=re.sub(r'\*','',l['text']).replace('_',' ').replace('PAS','pas').replace('REMONTÉ','remonté').replace('NOM','nom').strip('.').strip()+('.' if l['text'][-1] not in '?!' else '')
        a=[sys.executable,'-m','piper','-m',f'{D}/{m}.onnx','--length-scale',str(ls),'--noise-scale',str(n),'--noise-w-scale',str(nw),'-f','voix/raw.wav']
        if sp is not None:a+=['-s',str(sp)]
        subprocess.run(a+['--',t],check=True)
        if l['who']=='C':
            k={'reveal':.62,'monster':.72,'shrink':.84,'end':.9}[l['shot']];r=wave.open('voix/raw.wav').getframerate()
            flt=f'aresample={r},asplit[a][b];[a]asetrate={int(r*k)},atempo={min(1.2,.9/k):.2f},aresample=48000[x];[b]asetrate={int(r*k*.75)},atempo={min(1.6,.9/k/.75):.2f},aresample=48000,volume=.55[y];[x][y]amix=2:normalize=0,aecho=.8:.6:{"70|150:.35|.2" if k<.8 else "30:.15"},alimiter=limit=.9'
        run('ffmpeg','-v','error','-y','-i','voix/raw.wav','-filter_complex',flt+',silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-2,aresample=48000','-ac','1',f)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32)
    h=SR//24;e=np.array([np.sqrt((a[j:j+h]**2).mean()) for j in range(0,len(a),h)]);e=np.clip(e/(np.percentile(e,92)+1e-6),0,1)**.8
    E.append(dict(dur=round(len(a)/SR,3),rate=24,env=[round(float(x),2) for x in e]));print(i,l['who'],E[-1]['dur'],l['text'])
if os.path.exists('voix/raw.wav'):os.remove('voix/raw.wav')
json.dump(E,open('voix/env.json','w'))
