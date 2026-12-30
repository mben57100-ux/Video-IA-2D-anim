"""Bruitages synthétisés + mixage avec les voix -> out/mix.wav"""
import json,wave,subprocess,numpy as np
J=json.load(open('timing.json'));SR=48000;N=int((J['dur']+.1)*SR);sfx=np.zeros(N);vo=np.zeros(N);R=np.random.default_rng(3)
S={l['shot']:l for l in J['lines']}
def T(d):return np.arange(int(d*SR))/SR
def add(b,t,x,g=1):
    i=int(max(t,0)*SR);n=min(len(x),N-i)
    if n>0:b[i:i+n]+=x[:n]*g
def lp(x,f):
    F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(q/f)**4),len(x))
def hp(x,f):return x-lp(x,f)
def noise(d):return R.standard_normal(int(d*SR))
def fade(x,a,b):
    n=len(x);e=np.ones(n);a=int(a*SR);b=int(b*SR);e[:a]=np.linspace(0,1,a);e[-b:]*=np.linspace(1,0,b);return x*e
def ding(f=1320):t=T(1.4);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(3+2*k))/k for k in(1,2.01,3.0))
def boom(f=58,d=1.4):t=T(d);return np.sin(2*np.pi*(f*t+18*(1-np.exp(-t*9))/9))*np.exp(-t*3.2)+lp(noise(d),220)*np.exp(-t*7)*2
def drone(d,fs):t=T(d);return fade(sum(np.sin(2*np.pi*f*t+3*np.sin(t*.7*k))*(.7+.3*np.sin(t*(1.1+k*.3))) for k,f in enumerate(fs,1))/len(fs),.4,.4)
def clunk():t=T(.18);return np.sin(2*np.pi*140*t)*np.exp(-t*38)+hp(noise(.18),1500)*np.exp(-t*90)*.5
def door():d=.7;return fade(lp(noise(d),900)*.5+np.sin(2*np.pi*np.cumsum(np.linspace(90,130,int(d*SR)))/SR)*.3,.12,.2)
def whoosh():d=.35;return lp(noise(d),1500)*np.sin(np.pi*T(d)/d)**2
def pop():t=T(.09);return np.sin(2*np.pi*(420*t+2600*t*t))*np.exp(-t*40)
h=S['hall'];add(sfx,0,boom(),.5)
for t in(0,1.9):add(sfx,t,np.sign(np.sin(2*np.pi*100*T(.1)))*hp(noise(.1),2000)*.25)
add(sfx,0,drone(S['cabin']['t0'],[55,82.4,110.6]),.10)
b=S['button'];add(sfx,b['end']+.12,clunk(),.8);add(sfx,b['end']+.15,ding(660),.22);add(sfx,b['end']+.35,boom(44),.6)
c0,c1=S['cabin']['t0'],S['reveal']['t0'];add(sfx,c0,fade(lp(noise(c1-c0),160)*2+np.sin(2*np.pi*62*T(c1-c0)[:int((c1-c0)*SR)]),.2,.3),.16)
for k in range(5):add(sfx,c0+.35+k*.45,ding(990-k*70),.05)
q=S['cabincu'];t=T(.5);add(sfx,q['t0']+.2,fade(hp(lp(noise(.5),4200),1400)*(1+.7*np.sin(2*np.pi*27*t)),.1,.12),.09)
r=S['reveal'];add(sfx,r['t0'],ding(1100),.16);add(sfx,r['t0']+.05,door(),.3)
pre=r['start']-r['t0']
for i in range(7):add(sfx,r['t0']+pre*(.4+i*.06),pop(),.3)
add(sfx,r['start']-.25,boom(38,2),.9);d=S['exit']['t0']-r['t0'];add(sfx,r['t0'],drone(d,[41,43.6,61.7,87.3]),.17)
add(sfx,S['cu2']['t0'],whoosh(),.12);add(sfx,S['two']['t0']+.4,whoosh(),.15)
s=S['shrink'];t=T(.6);add(sfx,s['t0']+.2,fade(np.sin(2*np.pi*np.cumsum(520*np.exp(-t*2))/SR),.05,.2),.10)
e=S['exit'];add(sfx,e['t0'],ding(),.2);add(sfx,e['t0']+.12,door(),.3)
k=e['t0']+.7
while k<e['t1']-.1:add(sfx,k,clunk(),.22);k+=.37
z=S['end'];add(sfx,z['t0']+.05,pop(),.4);add(sfx,z['t0']+.3,pop(),.35);add(sfx,z['end']+.25,ding(1568),.14);add(sfx,z['end']+.4,ding(1976),.12)
for i,l in enumerate(J['lines']):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'voix/{i:02d}.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32);add(vo,l['start'],x)
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same');mix=vo+sfx*(1-.45*np.clip(env*12,0,1));mix/=np.abs(mix).max()/.9
w=wave.open('out/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
