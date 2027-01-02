# trechos de voz e pausas de cada tomada (0,01 s), para comparar com a pontuação antes de montar a legenda
import glob,re,subprocess,sys,wave,numpy as np
for f in sorted(glob.glob("lines/??_?.wav")):
    o=f[:-4]+".f.wav"; subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f,"-af","atempo=1.28","-ar","48000","-ac","1",o])
    w=wave.open(o); sr=48000; x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; h=480
    e=np.array([np.sqrt(np.mean(x[k:k+h]**2)) for k in range(0,len(x)-h,h)]); on=e>max(e.max()*.06,.004); r=[];k=0
    while k<len(on):
        if on[k]:
            j=k
            while j<len(on) and on[j]: j+=1
            if r and k-r[-1][1]<7: r[-1][1]=j
            else: r.append([k,j])
            k=j
        else: k+=1
    r=[q for q in r if q[1]-q[0]>=4]
    print(f[6:10],f"{len(x)/sr:.2f}"," ".join(f"{a/100:.2f}-{b/100:.2f}" for a,b in r))
