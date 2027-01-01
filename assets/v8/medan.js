/* Game Oyen v8.4 · MEDAN: badan jalan diratakan (kupasan & timbunan), tanah kota digambar per petak dengan rincian menurut jarak.
   Profil tinggi jalan dihitung di muka (medan8.js) dari Copernicus DEM: dihaluskan, sambungan antarjalan disamakan, tanjakan dibatasi. */
export const RW=[14,10,6.8,4.6,2.0],BAHU=2.6;             // lebar aspal per kelas; trotoar 2,2 m + 0,4 m
const kn=(x,z)=>Math.round(x*10)*1000003+Math.round(z*10);
// ---- daftar ruas jalan kendaraan (sama dengan daftar di kota.js), dipecah tiap ≤ 8 m; ditambah jalur kuda ----
// (hanya + − × ÷ dan akar: hasilnya sama persis di semua peramban, sebab urutan simpulnya harus cocok dengan medan8.js)
const jr=(x,z)=>Math.sqrt(x*x+z*z);
export function jaring(CITY,inOld,jalur){const X=[],Z=[],KN=new Map(),S=[],R=[],RUN=[];
  const simpul=(x,z)=>{const k=kn(x,z);let i=KN.get(k);if(i===undefined){i=X.length;KN.set(k,i);X.push(x);Z.push(z);}return i;};
  for(const cls of['0','1','2','3'])for(const a of(CITY.r[cls]||[])){const p=[];for(let i=0;i<a.length-1;i+=2)p.push([a[i]/10,a[i+1]/10]);let run=[];const c=+cls,tutup=()=>{if(run.length>1)RUN.push({p:run,hw:RW[c]/2,c});run=[];};
      for(let i=0;i<p.length-1;i++){if(jr(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])<.05)continue;const foot=c>=2&&inOld((p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);if(!foot){if(!run.length)run.push(p[i]);run.push(p[i+1]);}else tutup();}tutup();}
  // persimpangan: sepasang lengan paling lurus (kelas tertinggi) = jalan utama; jalan samping mendapat simpul tepat di tepi jalan utama
  const JS=new Map();for(const r of RUN){r.x=[];const p=r.p;for(let i=0;i<p.length;i++){const k=kn(p[i][0],p[i][1]);let A=JS.get(k);if(!A)JS.set(k,A=[]);for(const d of[-1,1]){const q=p[i+d];if(!q)continue;const L=jr(q[0]-p[i][0],q[1]-p[i][1]);A.push({r,i,d,ux:(q[0]-p[i][0])/L,uz:(q[1]-p[i][1])/L});}}}
  for(const A of JS.values()){if(A.length<3)continue;let bs=1e9,P=null;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const c=A[i].ux*A[j].ux+A[i].uz*A[j].uz;if(c>-.6)continue;const s=Math.max(A[i].r.c,A[j].r.c)+(1+c)*2;if(s<bs){bs=s;P=[A[i],A[j]];}}
    if(!P)continue;const hw=Math.max(P[0].r.hw,P[1].r.hw);for(const a of A){if(a===P[0]||a===P[1])continue;const sn=Math.abs(a.ux*P[0].uz-a.uz*P[0].ux);a.r.x.push([a.i,a.d,Math.min(16,(hw+1.5)/Math.max(.35,sn))]);}}
  const garis=(p,hw,c,ex)=>{const r=[],ri=R.length,C=[0];for(let i=1;i<p.length;i++)C.push(C[i-1]+jr(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const Lt=C[C.length-1],T=ex.map(([i,d,m])=>C[i]+d*m).filter(s=>s>.8&&s<Lt-.8&&C.every(c=>Math.abs(c-s)>.8)).sort((a,b)=>a-b);
    let a=simpul(p[0][0],p[0][1]);r.push(a);for(let i=0;i<p.length-1;i++){const[x0,z0]=p[i],[x1,z1]=p[i+1],L=C[i+1]-C[i];if(L<.05)continue;const F=[0];for(const s of T)if(s>C[i]&&s<C[i+1]&&(s-C[i])/L-F[F.length-1]>.8/L)F.push((s-C[i])/L);F.push(1);
      for(let u=0;u<F.length-1;u++){const f0=F[u],f1=F[u+1],n=Math.max(1,Math.ceil((f1-f0)*L/8-1e-6));for(let q=1;q<=n;q++){const f=f0+(f1-f0)*q/n,b=f===1?simpul(x1,z1):simpul(x0+(x1-x0)*f,z0+(z1-z0)*f);if(b!==a){S.push([a,b,hw,c,ri]);r.push(b);a=b;}}}}R.push({n:r,c,hw});};
  for(const r of RUN)garis(r.p,r.hw,r.c,r.x);
  const nJ=X.length,iJ=S.length;if(jalur){const p=[];for(let i=0;i<jalur.length;i+=6)p.push([jalur[i][0],jalur[i][1]]);if((jalur.length-1)%6){const e=jalur[jalur.length-1];p.push([e[0],e[1]]);}garis(p,3.5,9,[]);}
  return{X,Z,S,R,nJ,iJ};}
const ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// ---- raster ketinggian: H0 kisi 10 m -> kisi halus; ruas jalan dicap rata ke samping, tepinya melandai ke medan asli ----
// zona yang tidak boleh diubah (255) dan peralihannya (LZ dari pudar()); LZ = Uint8Array seukuran kisi halus
export function pudar(LZ,n,cincin){ // sebar tepi zona bernilai 254 keluar beberapa sel supaya tanah di sekitarnya kembali ke medan asli tanpa undakan
  let L=[];for(let k=0;k<LZ.length;k++)if(LZ[k]===254)L.push(k);for(let u=1;u<=cincin;u++){const v=Math.round(254*(1-u/(cincin+1))),N=[];for(const k of L){const i=k%n;for(const o of[i>0?k-1:-1,i<n-1?k+1:-1,k-n,k+n])if(o>=0&&o<LZ.length&&LZ[o]<v){LZ[o]=v;N.push(o);}}L=N;}return LZ;}
export function raster({g,H0,sub,J,T,LZ}){const n=(g.nx-1)*sub+1,st=g.st/sub,F=new Float32Array(n*n),nx=g.nx;
  for(let j=0;j<n;j++){const cj=Math.min(g.nz-2,(j/sub)|0),q=j/sub-cj;for(let i=0;i<n;i++){const ci=Math.min(nx-2,(i/sub)|0),p=i/sub-ci,k=cj*nx+ci,a=H0[k],b=H0[k+1],c=H0[k+nx],d=H0[k+nx+1];F[j*n+i]=p+q<=1?a+(b-a)*p+(c-a)*q:d+(c-d)*(1-p)+(b-d)*(1-q);}}
  const N2=n*n,W=new Float32Array(N2),V=new Float32Array(N2),D=new Float32Array(N2).fill(99),DV=new Float32Array(N2),M=4,JK=17,{X,Z,S}=J,nS=S.length; // jumlah bobot, tinggi terbobot, jarak ke tepi bahu, tinggi jalan terdekat
  // kemiringan memanjang di tiap ujung ruas (dari tetangga yang searah) supaya profil jalan melengkung halus, tidak patah tiap 8 m
  const LN=new Float32Array(nS),G0=new Float32Array(nS),G1=new Float32Array(nS),TT=Array.from({length:X.length},()=>[]);for(let i=0;i<nS;i++){const[a,b]=S[i];LN[i]=Math.hypot(X[b]-X[a],Z[b]-Z[a])||1e-3;TT[a].push(i);TT[b].push(i);}
  const landai=(i,v)=>{const[a,b]=S[i],o=v===a?b:a,ux=(X[o]-X[v])/LN[i],uz=(Z[o]-Z[v])/LN[i],gi=(T[o]-T[v])/LN[i];let bd=-.72,bj=-1,bo=0;for(const q of TT[v]){if(q===i)continue;const[c,d]=S[q],e=v===c?d:c,k=((X[e]-X[v])*ux+(Z[e]-Z[v])*uz)/LN[q];if(k<bd){bd=k;bj=q;bo=e;}}
    if(bj<0)return gi;const gj=(T[v]-T[bo])/LN[bj];return(gi*LN[bj]+gj*LN[i])/(LN[i]+LN[bj]);}; // naiknya jalan menjauhi simpul v
  for(let i=0;i<nS;i++){G0[i]=landai(i,S[i][0])*LN[i];G1[i]=-landai(i,S[i][1])*LN[i];}
  const sapu=(R_,f,q0,q1)=>{for(let q=q0;q<q1;q++){const[a,b,hw]=S[q],ax=X[a],az=Z[a],bx=X[b],bz=Z[b],ha=T[a],hb=T[b],R0=hw+(hw===3.5?1.2:BAHU),R2=R0+R_,dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1e-6,e0=G0[q],e1=G1[q],c2=3*(hb-ha)-2*e0-e1,c3=2*(ha-hb)+e0+e1;
    const i0=Math.max(0,Math.ceil((Math.min(ax,bx)-R2-g.x0)/st)),i1=Math.min(n-1,Math.floor((Math.max(ax,bx)+R2-g.x0)/st)),j0=Math.max(0,Math.ceil((Math.min(az,bz)-R2-g.z0)/st)),j1=Math.min(n-1,Math.floor((Math.max(az,bz)+R2-g.z0)/st)),RR=R2*R2;
    for(let j=j0;j<=j1;j++){const z=g.z0+j*st-az;for(let i=i0;i<=i1;i++){const x=g.x0+i*st-ax;let t=(x*dx+z*dz)/L2;t=t<0?0:t>1?1:t;const ex=x-dx*t,ez=z-dz*t,r2=ex*ex+ez*ez;if(r2>RR)continue;f(j*n+i,Math.sqrt(r2),R0,ha+t*(e0+t*(c2+t*c3)));}}}};
  const iJ=J.iJ,dekat_=(k,r,R0,h)=>{const d=r-R0;if(d<D[k]){D[k]=d;DV[k]=h;}};sapu(JK,dekat_,0,iJ);
  // jalur kuda mengalah di atas badan jalan: di persilangan permukaannya mengikuti jalan
  let DJ=null;if(iJ<nS){DJ=D.slice();sapu(JK,(k,r,R0,h)=>{if(DJ[k]>.3)dekat_(k,r,R0,h);},iJ,nS);}
  // rata-rata berbobot dengan ruas lain yang tingginya sepadan (sambungan); jalan sejajar yang jauh lebih tinggi/rendah tidak ikut menarik
  const imbang=(k,r,R0,h)=>{const u=1-r/(R0+M),e=(h-DV[k])/.9,w=(u*u+1e-4)/(1+e*e*e*e);W[k]+=w;V[k]+=w*h;};sapu(M,imbang,0,iJ);if(DJ)sapu(M,(k,r,R0,h)=>{if(DJ[k]>.3)imbang(k,r,R0,h);},iJ,nS);
  const ref=new Uint8Array((g.nx-1)*(g.nz-1));let ub=0;
  // tinggi rencana di sekitar jalan (rata ke samping mengikuti jalan terdekat)
  let jm=0;for(let k=0;k<D.length;k++)if(D[k]<=JK)jm++;const L=new Int32Array(jm),A=new Float32Array(jm);jm=0;
  for(let k=0;k<D.length;k++){const d=D[k];if(d>JK)continue;let hr=W[k]>0?V[k]/W[k]:DV[k];if(d>0&&W[k]>0){const m=ss(d/M);hr=hr*(1-m)+DV[k]*m;}A[jm]=hr;L[jm++]=k;}
  for(let q=0;q<jm;q++){const k=L[q],i=k%n,j=(k-i)/n,d=D[k],lz=LZ?LZ[k]>=254?1:LZ[k]/254:0;if(lz>=1)continue;const h0=F[k],hr=A[q];
      const B=Math.max(3,Math.min(JK,2.5+2.6*Math.abs(hr-h0))),t=ss(d/B);let h=hr*(1-t)+h0*t;if(lz>0)h=h*(1-lz)+h0*lz;if(Math.abs(h-h0)>.004){F[k]=h;ub++;const ci=(i/sub)|0,cj=(j/sub)|0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const u=ci-a*(i%sub===0?1:0),v=cj-b*(j%sub===0?1:0);if(u>=0&&v>=0&&u<g.nx-1&&v<g.nz-1)ref[v*(g.nx-1)+u]=1;}}}
  return{F,n,st,ref,D,ub};}
export const cari=(g,r)=>{const{F,n,st}=r,x0=g.x0,z0=g.z0,inv=1/st,m=n-1.0001;return(x,z)=>{let fx=(x-x0)*inv,fz=(z-z0)*inv;fx=fx<0?0:fx>m?m:fx;fz=fz<0?0:fz>m?m:fz;const i=fx|0,j=fz|0,p=fx-i,q=fz-j,k=j*n+i;return p+q<=1?F[k]+(F[k+1]-F[k])*p+(F[k+n]-F[k])*q:F[k+n+1]+(F[k+n]-F[k+n+1])*(1-p)+(F[k+1]-F[k+n+1])*(1-q);};};
// ---- jaring tanah bertingkat: petak 120 m (rinci) / 240 m (sedang) / 720 m (jauh); induk digambar sampai anak-anaknya siap ----
export function tanah({THREE,g,r,Hc,Yd,tetap,khusus,mat,grup,halus=[4,2,1],jarak=[260,820],anggaran=3}){
  const{F,n,st,ref,D}=r,sub=(n-1)/(g.nx-1),nc=g.nx-1,nx=g.nx;
  const triY=(A,i,j)=>{const ci=Math.min(nc-1,(i/sub)|0),cj=Math.min(nc-1,(j/sub)|0),p=i/sub-ci,q=j/sub-cj,k=cj*nx+ci,a=A[k],b=A[k+1],c=A[k+nx],d=A[k+nx+1];return p+q<=1?a+(b-a)*p+(c-a)*q:d+(c-d)*(1-p)+(b-d)*(1-q);};
  // petak yang medannya diturunkan di bawah lantai zona lama (kompleks, taman arkeologi, pasar): digambar menurut ketinggian lama
  const ambles=new Uint8Array(nc*nc);for(let j=0;j<nc;j++)for(let i=0;i<nc;i++){const k=j*nx+i;for(const o of[0,1,nx,nx+1])if(Math.abs(Yd[k+o]-Hc[k+o])>.02){ambles[j*nc+i]=1;break;}}
  const y=(i,j)=>{const k=j*n+i,ci=Math.min(nc-1,(i/sub)|0),cj=Math.min(nc-1,(j/sub)|0);let amb=0,hal=0;for(const a of(i%sub?[0]:[0,-1]))for(const b of(j%sub?[0]:[0,-1])){const u=ci+a+(i===n-1&&!a?0:0),v=cj+b;if(u<0||v<0||u>=nc||v>=nc)continue;amb|=ambles[v*nc+u];hal|=ref[v*nc+u];}
    if(!amb)return F[k];const x=g.x0+i*st,z=g.z0+j*st;if(hal&&!tetap(x,z))return F[k];const q=khusus&&khusus(x,z,F[k],HH);return q!==undefined&&q!==null&&q!==false?q:triY(Yd,i,j);};
  const HH=cari(g,r),lim=(v,m)=>v<0?0:v>m?m:v;
  const nrm=(i,j,o)=>{const k=j*n+i,a=lim(i-1,n-1),b=lim(i+1,n-1),c=lim(j-1,n-1),d=lim(j+1,n-1);let gx=(F[j*n+b]-F[j*n+a])/((b-a)*st),gz=(F[d*n+i]-F[c*n+i])/((d-c)*st);const m=1-ss((D[k]-3)/9);
    if(m<1){const u=i/sub,v=j/sub,ci=Math.min(nc-1,u|0),cj=Math.min(nc-1,v|0),p=u-ci,q=v-cj;let x=0,z=0;for(const[e,f,w]of[[0,0,(1-p)*(1-q)],[1,0,p*(1-q)],[0,1,(1-p)*q],[1,1,p*q]]){const I=ci+e,K=cj+f,l=Math.max(0,I-1),R=Math.min(nx-1,I+1),T=Math.max(0,K-1),B=Math.min(nx-1,K+1);x+=w*(Hc[K*nx+R]-Hc[K*nx+l])/((R-l)*g.st);z+=w*(Hc[B*nx+I]-Hc[T*nx+I])/((B-T)*g.st);}gx=gx*m+x*(1-m);gz=gz*m+z*(1-m);}
    const l=Math.sqrt(gx*gx+gz*gz+1);o[0]=-gx/l*127;o[1]=127/l;o[2]=-gz/l*127;};
  const R3=[0,0,0];
  function petak(c0,r0,N,q){const s=sub/q,m=N*q+1,ID=new Int32Array(m*m).fill(-1),P=[],Q=[],I=[];const o=(a,b)=>{const k=b*m+a;let v=ID[k];if(v<0){const i=c0*sub+a*s,j=r0*sub+b*s;v=ID[k]=P.length/3;P.push(g.x0+i*st,y(i,j),g.z0+j*st);nrm(i,j,R3);Q.push(R3[0],R3[1],R3[2],0);}return v;};
    const rf=(ci,cj)=>ci<0||cj<0||ci>=nc||cj>=nc?0:ref[cj*nc+ci];
    for(let cj=0;cj<N;cj++)for(let ci=0;ci<N;ci++){const X=c0+ci,Z=r0+cj,a=ci*q,b=cj*q;if(q>1&&rf(X,Z)){for(let v=0;v<q;v++)for(let u=0;u<q;u++){const A=o(a+u,b+v),B=o(a+u+1,b+v),C=o(a+u,b+v+1),E=o(a+u+1,b+v+1);I.push(A,C,B,B,C,E);}continue;}
      const U=q>1&&rf(X,Z-1),L=q>1&&rf(X-1,Z),Bw=q>1&&rf(X,Z+1),Rr=q>1&&rf(X+1,Z);if(!(U||L||Bw||Rr)){const A=o(a,b),B=o(a+q,b),C=o(a,b+q),E=o(a+q,b+q);I.push(A,C,B,B,C,E);continue;}
      const T=[],h=q>>1;// keliling petak, berlawanan arah supaya muka menghadap ke atas
      for(let v=0;v<q;v+=L?1:q)T.push(o(a,b+v));for(let u=0;u<q;u+=Bw?1:q)T.push(o(a+u,b+q));for(let v=q;v>0;v-=Rr?1:q)T.push(o(a+q,b+v));for(let u=q;u>0;u-=U?1:q)T.push(o(a+u,b));const c=o(a+h,b+h);for(let t=0;t<T.length;t++)I.push(c,T[t],T[(t+1)%T.length]);}
    // rok di tepi petak menutup celah antartingkat
    const dr=[0,1.2,3,5][q===4?1:q===2?2:3];const tepi=L=>{let pv=-1,pd=-1;for(const v of L){if(v<0)continue;const d=P.length/3;P.push(P[v*3],P[v*3+1]-dr,P[v*3+2]);Q.push(Q[v*4],Q[v*4+1],Q[v*4+2],0);if(pv>=0)I.push(pv,pd,v,v,pd,d,pv,v,pd,v,d,pd);pv=v;pd=d;}};const G_=[[],[],[],[]];for(let t=0;t<m;t++){G_[0].push(ID[t]);G_[1].push(ID[(m-1)*m+t]);G_[2].push(ID[t*m]);G_[3].push(ID[t*m+m-1]);}G_.forEach(tepi);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));geo.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(Q),4,true));geo.setIndex(new THREE.BufferAttribute(P.length/3<65536?new Uint16Array(I):new Uint32Array(I),1));geo.computeBoundingSphere();geo.computeBoundingBox();
    const M=new THREE.Mesh(geo,mat);M.receiveShadow=true;M.castShadow=false;M.matrixAutoUpdate=false;M.userData.k80=1;M.userData.noChunk=1;M.name='Tanah8';M.visible=false;M.raycast=()=>{};grup.add(M);return M;}
  // pohon petak: akar 72 sel (720 m) -> 24 sel -> 12 sel
  const Nk=[72,24,12],akar=[];const simpul=(c,b,t)=>({c,b,t,m:null,a:null,x0:g.x0+c*g.st,z0:g.z0+b*g.st,L:Nk[t]*g.st,pk:0});
  for(let j=0;j<nc;j+=72)for(let i=0;i<nc;i+=72){const s=simpul(i,j,0);s.m=petak(i,j,72,halus[2]);akar.push(s);}
  const anak=s=>{if(s.a)return s.a;s.a=[];const k=Nk[s.t]/Nk[s.t+1],w=Nk[s.t+1];for(let j=0;j<k;j++)for(let i=0;i<k;i++)s.a.push(simpul(s.c+i*w,s.b+j*w,s.t+1));return s.a;};
  const jk=(s,x,yy,z)=>{const dx=Math.max(s.x0-x,0,x-s.x0-s.L),dz=Math.max(s.z0-z,0,z-s.z0-s.L);return Math.sqrt(dx*dx+dz*dz+yy*yy);};
  let sisa=0,seri=0,lx=1e9,ly=0,lz=1e9,tung=1;const st_={n:0,tri:0,bangun:0};
  const sembunyi=s=>{if(s.m)s.m.visible=false;if(s.a)for(const c of s.a)sembunyi(c);};
  function pilih(s,x,yy,z){const bagi=s.t<2&&jk(s,x,yy,z)<jarak[1-s.t]*skala;if(bagi){const A=anak(s);let siap=true;const L=A.map(c=>[jk(c,x,yy,z),c]).sort((a,b)=>a[0]-b[0]);for(const[,c]of L)if(!c.m){if(sisa>0){c.m=petak(c.c,c.b,Nk[c.t],halus[2-c.t]);sisa--;st_.bangun++;}else{siap=false;tung=1;}}if(siap){if(s.m)s.m.visible=false;for(const c of A)pilih(c,x,yy,z);return;}}
    if(s.a)for(const c of s.a)sembunyi(c);s.m.visible=true;st_.n++;st_.tri+=s.m.geometry.index.count/3;}
  let skala=1;const api={akar,st:st_,y,
    // tanah yang tampak di sini jauh di bawah medan (diturunkan untuk lantai zona lama)?
ambles(x,z){const u=Math.max(0,Math.min(n-1.001,(x-g.x0)/st)),v=Math.max(0,Math.min(n-1.001,(z-g.z0)/st)),i=u|0,j=v|0;if(!ambles[Math.min(nc-1,(j/sub)|0)*nc+Math.min(nc-1,(i/sub)|0)])return false;const p=u-i,q=v-j,e=(a,b)=>y(i+a,j+b)-F[(j+b)*n+i+a],d=p+q<=1?(1-p-q)*e(0,0)+p*e(1,0)+q*e(0,1):(p+q-1)*e(1,1)+(1-p)*e(0,1)+(1-q)*e(1,0);return d<-.6;},
    skala:v=>{if(v!==skala){skala=v;tung=1;}},
    tick(x,yy,z,semua){if(!semua&&!tung&&Math.hypot(x-lx,z-lz)<12&&Math.abs(yy-ly)<12)return;lx=x;ly=yy;lz=z;tung=0;st_.n=st_.tri=0;let u=semua?40:1;do{sisa=semua?1e9:anggaran;tung=0;st_.n=st_.tri=0;for(const s of akar)pilih(s,x,yy,z);}while(tung&&--u>0);
      // buang petak rinci yang sudah jauh supaya memori tidak menumpuk
      if(++seri%40===0)for(const s of akar)if(s.a)for(const b of s.a)if(b.a&&jk(b,x,yy,z)>jarak[0]*skala+420){for(const c of b.a)if(c.m){grup.remove(c.m);c.m.geometry.dispose();}b.a=null;}}};
  return api;}

// ---- persilangan jalur kuda: gambar kuda di aspal dan rambu segitiga di tepi jalan ----
export function rambuKuda({THREE,V,C,H,at}){
  const kuda=(g,s,warna)=>{ // siluet kuda berjalan dengan penunggang; kotak -1..1
    g.save();g.scale(s,s);g.fillStyle=g.strokeStyle=warna;g.lineCap=g.lineJoin='round';
    g.beginPath();g.moveTo(-.56,-.10);g.bezierCurveTo(-.40,-.23,-.14,-.13,.10,-.18);g.bezierCurveTo(.24,-.22,.34,-.36,.44,-.56);g.lineTo(.47,-.67);g.lineTo(.54,-.58);g.bezierCurveTo(.66,-.52,.74,-.42,.80,-.31);g.bezierCurveTo(.81,-.24,.74,-.21,.69,-.24);g.bezierCurveTo(.63,-.29,.58,-.31,.53,-.30);g.bezierCurveTo(.48,-.15,.45,.02,.36,.13);g.bezierCurveTo(.16,.22,-.14,.20,-.32,.15);g.bezierCurveTo(-.50,.18,-.62,.04,-.56,-.10);g.fill();
    g.lineWidth=.105;for(const L of[[.31,.08,.47,.33,.38,.55,.44,.74],[.24,.10,.20,.40,.24,.74],[-.44,.06,-.40,.32,-.55,.52,-.50,.74],[-.34,.10,-.22,.36,-.28,.56,-.18,.74]]){g.beginPath();g.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)g.lineTo(L[i],L[i+1]);g.stroke();}
    g.lineWidth=.09;g.beginPath();g.moveTo(-.55,-.07);g.bezierCurveTo(-.76,-.06,-.74,.18,-.80,.32);g.stroke();
    g.beginPath();g.arc(.05,-.80,.105,0,7);g.fill();g.lineWidth=.19;g.beginPath();g.moveTo(.02,-.56);g.lineTo(-.04,-.24);g.stroke();g.lineWidth=.085;g.beginPath();g.moveTo(.05,-.55);g.lineTo(.24,-.37);g.lineTo(.40,-.35);g.stroke();g.lineWidth=.10;g.beginPath();g.moveTo(-.02,-.22);g.lineTo(.14,-.03);g.lineTo(.06,.20);g.stroke();g.restore();};
  const kanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
  // gambar di aspal
  const tA=kanvas(256,256,g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);g.translate(128,140);kuda(g,118,'#fff');});
  const mA=V.patch(new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),'pikto',{vHead:'attribute vec2 aU;varying vec2 vU;',vBody:'vU=aU;',fHead:'varying vec2 vU;uniform sampler2D tPk;',surf:'vec4 a=texture2D(tNoi,vPw.xz/1.7),b=texture2D(tNoi,vPw.xz/19.);float w=smoothstep(.12,.42,a.r*.55+a.a*.3+b.g*.4-.13);diffuseColor.rgb=vec3(.60,.585,.54)*(.8+.35*a.g);diffuseColor.a=texture2D(tPk,vU).r*w*.9*(1.-smoothstep(90.,260.,length(vViewPosition)));v8R=.75;v8N=normalize(vNw);'});mA.userData.u={tPk:{value:tA}};
  const P=[],U=[],I=[],G=new THREE.Group();G.name='SilangKuda8';
  // rambu: segitiga putih bertepi merah
  const tR=kanvas(256,256,g=>{const seg=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3;g.lineTo(128+Math.cos(a)*r,156+Math.sin(a)*r);}g.closePath();g.fill();};g.fillStyle='#8d9196';g.fillRect(0,0,256,256);g.lineJoin='round';seg(152,'#c4161c');seg(102,'#f4f2ec');g.translate(128,170);kuda(g,46,'#15161a');});
  const pl=new THREE.Shape(),rr=.50,q3=i=>{const a=Math.PI/2+i*2*Math.PI/3;return[Math.cos(a)*rr,Math.sin(a)*rr];};{const k=[0,1,2].map(q3);for(let i=0;i<3;i++){const a=k[i],b=k[(i+1)%3],c=k[(i+2)%3],f=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],u=f(a,c,.10),v=f(a,b,.10);i?pl.lineTo(...u):pl.moveTo(...u);pl.quadraticCurveTo(a[0],a[1],v[0],v[1]);}pl.closePath();}
  const gP=new THREE.ExtrudeGeometry(pl,{depth:.025,bevelEnabled:false,curveSegments:5});{const p=gP.attributes.position,n=gP.attributes.normal,u=gP.attributes.uv;for(let i=0;i<p.count;i++){const depan=n.getZ(i)>.5;u.setXY(i,depan?.5+p.getX(i)*1.16:.02,depan?.39+p.getY(i)*1.16:.02);}gP.translate(0,2.55,.035);}
  const gT=new THREE.CylinderGeometry(.032,.032,2.95,10);gT.translate(0,1.475,0);
  const tempat=[];const ada=(x,z)=>tempat.some(q=>Math.hypot(q[0]-x,q[1]-z)<9);
  for(const s of V.silangM)for(const h of s.henti||[]){const[x,z,fx,fz]=h;
      // gambar kuda 4,5 m sebelum garis berhenti, menghadap pengemudi
      {const cx=x-fx*3.6,cz=z-fz*3.6;if(at(0,cx,cz)<-.8){const b=P.length/3,n=4,L=2.7,W=Math.min(2.2,s.w/2-.9),rx=-fz,rz=fx;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const a=(i/n-.5)*L,o=(j/n-.5)*W,px=cx+fx*a+rx*o,pz=cz+fz*a+rz*o;P.push(px,H(px,pz)+.024,pz);U.push(j/n,i/n);}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=b+i*(n+1)+j;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}}}
      for(let D=9;D<30;D+=1.5){const px=x-fx*D-fz*(s.w/4+.55),pz=z-fz*D+fx*(s.w/4+.55);if(!V.kerb(px,pz)||V.dWall(px,pz)<.5||at(0,px,pz)<.25)continue;if(!ada(px,pz))tempat.push([px,pz,Math.atan2(-fx,-fz)]);break;}}
  if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aU',new THREE.Float32BufferAttribute(U,2));const n=new Float32Array(P.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setIndex(I);if((P[I[1]*3+2]-P[I[0]*3+2])*(P[I[2]*3]-P[I[0]*3])-(P[I[1]*3]-P[I[0]*3])*(P[I[2]*3+2]-P[I[0]*3+2])<0){I.reverse();g.setIndex(I);}const m=new THREE.Mesh(g,mA);m.receiveShadow=true;m.renderOrder=1;m.userData.k80=1;m.userData.noAO=1;m.name='Marka8Kuda';G.add(m);}
  if(tempat.length){const o=new THREE.Object3D(),buat=(g,m)=>{const im=new THREE.InstancedMesh(g,m,tempat.length);tempat.forEach(([x,z,r],i)=>{o.position.set(x,H(x,z)+V.HK_,z);o.rotation.y=r;o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.k80=1;im.userData.noChunk=1;im.name='RambuKuda8';G.add(im);};V.HK_=.12;buat(gT,new THREE.MeshStandardMaterial({color:0x8d9196,roughness:.55,metalness:.3}));buat(gP,new THREE.MeshStandardMaterial({map:tR,roughness:.5}));}
  V.G.add(G);V.rambuK=tempat;console.log('v8 silang kuda '+V.silang.length+' · rambu '+tempat.length);return G;}
// ---- alat potong geometri dunia lama di tepi jalan ----
// potong(): simpan bagian segitiga dengan f(x,z)<=0 (x,z dunia); buang(): buang gugus segitiga utuh yang menyentuh f>0
export function potong(THREE,geo,mw,f,maks=2.5){const p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color,ix=geo.index,v=new THREE.Vector3(),P=[],N=[],K=[],cs=c?c.itemSize:0;
  const ttk=i=>{v.fromBufferAttribute(p,i).applyMatrix4(mw);const o=[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)];for(let k=0;k<cs;k++)o.push(c.getComponent(i,k));o.x=v.x;o.z=v.z;o.y=v.y;o.f=f(v.x,v.z);return o;};
  const tgh=(a,b,t)=>{const o=a.map((q,i)=>q+(b[i]-q)*t);o.x=a.x+(b.x-a.x)*t;o.z=a.z+(b.z-a.z)*t;o.y=a.y+(b.y-a.y)*t;return o;};
  const tls=a=>{P.push(a[0],a[1],a[2]);N.push(a[3],a[4],a[5]);for(let k=0;k<cs;k++)K.push(a[6+k]);};
  const seg=(a,b,d,t)=>{const m0=Math.min(a.f,b.f,d.f),m1=Math.max(a.f,b.f,d.f),ab=Math.hypot(a.x-b.x,a.z-b.z),bd=Math.hypot(b.x-d.x,b.z-d.z),da=Math.hypot(d.x-a.x,d.z-a.z),L=Math.max(ab,bd,da);
    if(m1<=-L){tls(a);tls(b);tls(d);return;}if(m0>=L)return;
    if(L>maks&&t<14){const F=q=>{q.f=f(q.x,q.z);return q;};if(L===ab){const m=F(tgh(a,b,.5));seg(a,m,d,t+1);seg(m,b,d,t+1);}else if(L===bd){const m=F(tgh(b,d,.5));seg(a,b,m,t+1);seg(a,m,d,t+1);}else{const m=F(tgh(d,a,.5));seg(a,b,m,t+1);seg(m,b,d,t+1);}return;}
    if(m1<=0){tls(a);tls(b);tls(d);return;}if(m0>=0)return;const Q=[],A=[a,b,d];for(let i=0;i<3;i++){const u=A[i],w=A[(i+1)%3];if(u.f<=0)Q.push(u);if((u.f<=0)!==(w.f<=0))Q.push(tgh(u,w,u.f/(u.f-w.f)));}for(let i=1;i<Q.length-1;i++){tls(Q[0]);tls(Q[i]);tls(Q[i+1]);}};
  const m=ix?ix.count:p.count,I=i=>ix?ix.getX(i):i;for(let i=0;i<m;i+=3)seg(ttk(I(i)),ttk(I(i+1)),ttk(I(i+2)),0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(cs){const u=new Uint8Array(K.length);for(let i=0;i<u.length;i++)u[i]=Math.max(0,Math.min(255,Math.round(K[i]*255)));g.setAttribute('color',new THREE.BufferAttribute(u,cs,true));}g.computeBoundingSphere();g.computeBoundingBox();return g;}
export function buang(THREE,geo,mw,f){const p=geo.attributes.position,ix=geo.index,v=new THREE.Vector3(),n=p.count,ib=new Int32Array(n).map((_,i)=>i),cr=i=>{while(ib[i]!==i)i=ib[i]=ib[ib[i]];return i;},K=new Map(),luar=new Uint8Array(n);
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(mw);const k=Math.round(v.x*50)+','+Math.round(v.y*50)+','+Math.round(v.z*50),j=K.get(k);if(j===undefined)K.set(k,i);else ib[cr(i)]=cr(j);luar[i]=f(v.x,v.z)>0?1:0;}
  const m=ix.count;for(let i=0;i<m;i+=3){const a=cr(ix.getX(i));ib[cr(ix.getX(i+1))]=a;ib[cr(ix.getX(i+2))]=a;}const b=new Uint8Array(n);for(let i=0;i<n;i++)if(luar[i])b[cr(i)]=1;
  const O=[];for(let i=0;i<m;i+=3)if(!b[cr(ix.getX(i))])O.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));if(O.length===m)return 0;geo.setIndex(O);return(m-O.length)/3;}
// ---- tembok batu rendah di sepanjang garis L=[[x,z],...]: puncak = tanah tertinggi di kedua sisi + tinggi, dihaluskan ----
export function tembok({THREE,L,atas,bawah,tinggi=.95,tebal=.5,badan,tutup}){const n=L.length,T=L.map(p=>atas(p[0],p[1])),mx=T.map((_,i)=>Math.max(...T.slice(Math.max(0,i-2),i+3))),pk=mx.map((_,i)=>{const a=mx.slice(Math.max(0,i-3),i+4);return a.reduce((x,y)=>x+y,0)/a.length+tinggi;}),dr=L.map(p=>bawah(p[0],p[1])-1.6);
  const nr=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];});
  const G=new THREE.Group(),buat=(w,y0,y1,mat)=>{const P=[],N=[],K=[],I=[];const q=(a,b,c,d,nn)=>{const k=P.length/3;for(const v of[a,b,c,d]){P.push(...v);N.push(...nn);K.push(1,1,1);}I.push(k,k+2,k+1,k,k+3,k+2);};
      const t=(i,s,y)=>[L[i][0]+nr[i][0]*w/2*s,y,L[i][1]+nr[i][1]*w/2*s];
      for(let i=0;i<n-1;i++){for(const s of[1,-1]){const nn=[nr[i][0]*s,0,nr[i][1]*s],a=t(i,s,y0(i)),b=t(i+1,s,y0(i+1)),c=t(i+1,s,y1(i+1)),d=t(i,s,y1(i));s>0?q(b,a,d,c,nn):q(a,b,c,d,nn);}q(t(i,-1,y1(i)),t(i+1,-1,y1(i+1)),t(i+1,1,y1(i+1)),t(i,1,y1(i)),[0,1,0]);q(t(i,1,y0(i)),t(i+1,1,y0(i+1)),t(i+1,-1,y0(i+1)),t(i,-1,y0(i)),[0,-1,0]);}
      for(const[i,s]of[[0,-1],[n-1,1]]){const j=s<0?1:n-2,dx=L[i][0]-L[j][0],dz=L[i][1]-L[j][1],l=Math.hypot(dx,dz)||1,nn=[dx/l,0,dz/l];s<0?q(t(i,1,y0(i)),t(i,-1,y0(i)),t(i,-1,y1(i)),t(i,1,y1(i)),nn):q(t(i,-1,y0(i)),t(i,1,y0(i)),t(i,1,y1(i)),t(i,-1,y1(i)),nn);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.k80=1;m.layers.enable(7);G.add(m);return m;};
  buat(tebal,i=>dr[i],i=>pk[i],badan).name='TembokTaman8';buat(tebal+.16,i=>pk[i]-.02,i=>pk[i]+.13,tutup||badan).name='TembokTaman8Atas';return G;}
