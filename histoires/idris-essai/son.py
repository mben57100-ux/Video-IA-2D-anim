"""Bruitages synthétisés de l'essai Idris (9 s) -> build/son.wav"""
import numpy as np,wave,os
SR=48000;D=9.0;N=int(D*SR);b=np.zeros(N);R=np.random.default_rng(4);T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*(1/(1+(q/hi)**4))*(1-1/(1+(q/max(lo,1))**4)),len(x))
def add(t,x,g):
    i=int(t*SR);n=min(len(x),N-i);b[i:i+n]+=x[:n]*g
def env(x,a,r):
    e=np.ones(len(x));a=int(a*SR);r=int(r*SR);e[:a]=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r);return x*e
nz=lambda d,lo,hi:(lambda x:x/np.abs(x).max())(filt(R.standard_normal(int(d*SR)),lo,hi))
add(0,env(nz(D,60,500),.3,.5),.05)                                   # vent
for k in np.arange(.2,2.9,.62):
    t=T(.05);add(k,np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.05)*.5,.03)   # grillon
for i in range(6):                                                       # claquettes
    k=.25+i*.53
    if k<2.95:add(k,nz(.09,300,2600)*np.exp(-T(.09)*55),.30);add(k+.07,nz(.05,900,5000)*np.exp(-T(.05)*90),.20)
t=T(1.6);add(2.95,env(nz(1.6,25,160),.25,.5),.55);add(2.95,env(np.sin(2*np.pi*(38*t+9*t*t)),.3,.4),.40)   # le sol gronde
t=T(1.6);f=78+26*np.sin(np.pi*t/1.6)+5*np.sin(2*np.pi*23*t);ph=2*np.pi*np.cumsum(f)/SR
ro=sum(np.sin(ph*k)/k**.8 for k in range(1,14))*(.6+.4*np.sin(2*np.pi*31*t));ro=filt(ro+nz(1.6,150,1800)*2.2,50,2200);ro/=np.abs(ro).max()
add(3.7,env(ro,.12,.7),.75);add(3.7,np.sin(2*np.pi*46*T(1))*np.exp(-T(1)*4),.6)
t=T(.75);s=nz(.75,1500,6000)*(1+.8*np.sin(2*np.pi*(18*t+14*t*t)))*.5;add(5.45,env(s,.12,.18),.24)          # gorgée
t=T(.4);add(6.45,env(nz(.4,500,2600),.08,.28),.13)                                                          # soupir
t=T(.35);add(8.2,sum(np.sin(2*np.pi*f*t)*np.exp(-t*12) for f in(1568,2349)),.10)
b[-int(.15*SR):]*=np.linspace(1,0,int(.15*SR));b/=np.abs(b).max()/.85
os.makedirs('histoires/idris-essai/build',exist_ok=True);w=wave.open('histoires/idris-essai/build/son.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes())
