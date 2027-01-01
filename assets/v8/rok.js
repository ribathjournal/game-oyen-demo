// Rok dan juntai kerudung yang hidup: 8 bilah x 2 ruas mengikuti kaki (tidak pernah ditembus), dengan pegas, angin langkah, dan gravitasi.
// Semua hitungan memakai ruang lokal tulang Hips (meter, X = kiri badan, Y = atas, Z = depan).
export function buatRok(THREE,root){
  const V3=THREE.Vector3,Q=THREE.Quaternion,B={};root.traverse(o=>{if(o.isBone)B[o.name.replace(/^mixamorig:?/,'')]=o;});
  if(!B.rokA0||!B.rokB0||!B.LeftUpLeg||!B.LeftFoot)return null;
  const N=8,TAU=Math.PI*2,[cx,cz]=B.rokA0.userData.pusat||[-.009,.0057],kj=B.rokA0.userData.jari||1,P=[];
  const SS=(a,b,x)=>{x=x<=a?0:x>=b?1:(x-a)/(b-a);return x*x*(3-2*x);};
  for(let i=0;i<N;i++){const a=B['rokA'+i],b=B['rokB'+i],ph=i*TAU/N,s=Math.sin(ph),c=Math.cos(ph),u=b.userData.ujung||[0,-.28,0];
    const ua=(a.position.x-cx)*s+(a.position.z-cz)*c,u1=b.position.x*s+b.position.z*c,v1=-b.position.y,u2=u[0]*s+u[2]*c,v2=-u[1];
    P.push({a,b,ph,ax:new V3(-c,0,s),ua,ya:a.position.y,l1:Math.hypot(u1,v1),a0:Math.atan2(u1,v1),l2:Math.hypot(u2,v2),b0:Math.atan2(u2,v2),ra:0,rb:0,ta:0,tb:0,va:0,vb:0,oa:0,ob:0});}
  for(const p of P){p.ta=p.a0;p.tb=p.b0;}
  // titik uji sepanjang kaki: [ruas, t, jari-jari]
  const PT=[[0,.40,.066],[0,.62,.068],[0,.82,.066],[0,1,.064],[1,.22,.066],[1,.45,.070],[1,.68,.066],[1,.90,.054],[2,.75,.060,1.12],[2,1.7,.056,1.15]];
  const pk=[];for(let i=0;i<PT.length*2;i++)pk.push({r:0,ph:0,y:0});
  const vH=new V3(),vK=new V3(),vF=new V3(),vT=new V3(),q1=new Q(),q2=new Q(),t1=new V3();
  function kaki(){let n=0;for(const s of['Left','Right']){const up=B[s+'UpLeg'],lo=B[s+'Leg'],ft=B[s+'Foot'],to=B[s+'ToeBase'];vH.copy(up.position);q1.copy(up.quaternion);vK.copy(lo.position).applyQuaternion(q1).add(vH);q2.copy(q1).multiply(lo.quaternion);vF.copy(ft.position).applyQuaternion(q2).add(vK);q2.multiply(ft.quaternion);if(to)vT.copy(to.position).applyQuaternion(q2).add(vF);else vT.copy(vF);
      for(const[k,t,r,g=1.05] of PT){if(k===0)t1.copy(vH).lerp(vK,t);else if(k===1)t1.copy(vK).lerp(vF,t);else t1.copy(vF).lerp(vT,t);const x=t1.x-cx,z=t1.z-cz,o=pk[n++];o.r=(Math.hypot(x,z)+r*kj)*g;o.ph=Math.atan2(x,z);o.y=t1.y;}}}
  const EX=new Float32Array(N);
  function ratakan(r,o,a,k){for(let i=0;i<N;i++)EX[i]=P[i][r]-P[i][o]-P[i][a];for(let t=0;t<2;t++)for(let i=0;i<N;i++){const m=Math.max(EX[(i+1)%N],EX[(i+N-1)%N])*k;if(m>EX[i])EX[i]=m;}for(let i=0;i<N;i++)P[i][r]=EX[i]+P[i][o]+P[i][a];}
  function syarat(simpan){ // sudut terkecil tiap bilah supaya kaki tidak menembus kain
    for(const p of P){let ra=-9;
      for(const o of pk){let d=Math.abs(o.ph-p.ph)%TAU;if(d>Math.PI)d=TAU-d;const w=1-SS(.80,1.75,d);if(w<=0)continue;const u=o.r-p.ua,v=p.ya-o.y,s=Math.hypot(u,v);let th=Math.atan2(u,v);if(s>p.l1*1.15)th-=.24*SS(p.l1*1.15,p.l1*1.45,s);th=p.a0+(th-p.a0)*w;if(th>ra)ra=th;}
      p.ra=Math.min(1.62,ra);}
    if(!simpan)ratakan('ra','oa','a0',.60);
    for(const p of P){const ta=Math.max(p.a0,simpan?p.ra:p.ra-p.oa,simpan?-9:p.ta),ub=p.ua+Math.sin(ta)*p.l1,yb=p.ya-Math.cos(ta)*p.l1;let rb=-9;
      for(const o of pk){const dv=yb-o.y;if(dv<-.12)continue;let d=Math.abs(o.ph-p.ph)%TAU;if(d>Math.PI)d=TAU-d;let w=1-SS(.80,1.75,d);if(w<=0)continue;const jr=Math.hypot(o.r-ub,yb-o.y);w*=(1-SS(p.l2*1.0,p.l2*1.22,jr))*SS(p.l2*.28,p.l2*.62,jr);if(w<=0)continue;let th=Math.atan2(o.r-ub,yb-o.y);th=p.b0+(th-p.b0)*w;if(th>rb)rb=th;}
      p.rb=Math.min(1.5,rb);}
    if(!simpan)ratakan('rb','ob','b0',.55);
    if(simpan)for(const p of P){p.oa=Math.max(0,p.ra-p.a0);p.ob=Math.max(0,p.rb-p.b0);}}
  // saat berlari tumit tidak ditendang setinggi anak laki-laki berbaju pendek: tekukan lutut di atas ~70 derajat dilunakkan
  const LT=['LeftLeg','RightLeg'].map(k=>({b:B[k],r:B[k].quaternion.clone(),o:new Q(),w:new Q(),pas:false}));
  function lutut(k){for(const l of LT){const q=l.b.quaternion;if(l.pas&&q.equals(l.w))q.copy(l.o);l.pas=false;if(k<=0)continue;q1.copy(l.r).invert().multiply(q);const a=2*Math.acos(Math.min(1,Math.abs(q1.w)));if(a<.95)continue;const a2=.95+(a-.95)*(1-.74*k);l.o.copy(q);q.copy(l.r).slerp(l.o,a2/a);l.w.copy(q);l.pas=true;}}
  kaki();syarat(true);            // pose asal = jarak longgar bawaan, jadi rok diam tidak berubah bentuk
  // juntai: bandul di dada
  const JA=B.junA,JB=B.junB,SP=B.Spine2;let jp=null,jv=new V3();const jr=new V3(),pw=new V3(),qw=new Q(),qi=new Q(),dl=new V3(),qd=new Q(),I=new Q();
  if(JA&&JB){const u=JB.userData.ujung||[0,-.1,0];jr.set(JB.position.x+u[0],JB.position.y+u[1],JB.position.z+u[2]);}
  const jl=jr.length()||.2;jr.normalize();let f=0;
  return{P,B,titik:()=>pk.map(o=>[+(o.ph*57.3).toFixed(0),+o.r.toFixed(3),+o.y.toFixed(3)]),
    // vx,vz: kecepatan di arah badan (m/dtk); vy: naik-turun; lari: 0..1
    tick(dt,vx=0,vz=0,vy=0,pas=false){dt=Math.min(Math.max(dt,0),.05);f+=dt;lutut(pas?0:SS(2.4,4,vz));/* v8.90: pas = kaki sudah ditapakkan langkah9.js, lututnya jangan diubah lagi */kaki();syarat(false);const sp=Math.hypot(vx,vz);
      for(let k=0;k<N;k++){const p=P[k],s=Math.sin(p.ph),c=Math.cos(p.ph),dr=-(vx*s+vz*c)*.028,na=p.ra-p.oa,kb=SS(.6,4.5,sp)*.020*Math.sin(f*9.5+p.ph*2.0);
        // kain tetangga ikut tertarik sedikit
        let ga=p.a0+Math.max(-.05,Math.min(.22,dr))+Math.max(0,-vy)*.035+kb;ga=Math.max(ga,na);
        const w1=13,w2=10,z1=.62,z2=.50;let n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;
        for(let i=0;i<n;i++){p.va+=(w1*w1*(ga-p.ta)-2*z1*w1*p.va)*h;p.ta+=p.va*h;if(p.ta<na){p.ta=na;if(p.va<0)p.va=0;}}
        const ext=p.ta-p.a0,gb=Math.max(p.b0+Math.max(-.06,Math.min(.34,dr*1.5))+Math.max(0,-vy)*.05+kb*1.6+Math.min(.10,ext*.25)-Math.max(0,ext-.9)*.10,p.rb-p.ob);
        for(let i=0;i<n;i++){p.vb+=(w2*w2*(gb-p.tb)-2*z2*w2*p.vb)*h;p.tb+=p.vb*h;const nb2=p.rb-p.ob;if(p.tb<nb2){p.tb=nb2;if(p.vb<0)p.vb=0;}}}
      for(const p of P){const da=p.ta-p.a0,db=p.tb-p.b0-da;p.a.quaternion.setFromAxisAngle(p.ax,da);p.b.quaternion.setFromAxisAngle(p.ax,db);}
      if(JA&&JB&&SP){SP.updateWorldMatrix(true,false);SP.matrixWorld.decompose(pw,qw,t1);const sc=t1.x||1;pw.copy(JA.position).applyMatrix4(SP.matrixWorld);qi.copy(qw).invert();const L=jl*sc;
        if(!jp||jp.distanceTo(pw)>L*4){jp=new V3().copy(jr).applyQuaternion(qw).multiplyScalar(L).add(pw);jv.set(0,0,0);}
        const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){const kd=Math.exp(-3.2*h);jv.multiplyScalar(kd);jv.y-=9.8*sc*h;t1.copy(jp);jp.addScaledVector(jv,h);dl.copy(jp).sub(pw).normalize().applyQuaternion(qi);
            const mz=jr.z-.015;if(dl.z<mz)dl.z=mz;if(dl.z>.62)dl.z=.62;dl.x=Math.max(jr.x-.30,Math.min(jr.x+.30,dl.x));if(dl.y>-.45)dl.y=-.45;dl.normalize();jp.copy(dl).applyQuaternion(qw).multiplyScalar(L).add(pw);jv.copy(jp).sub(t1).multiplyScalar(h>0?1/h:0);if(jv.length()>6*sc)jv.setLength(6*sc);}
        qd.setFromUnitVectors(jr,dl);JA.quaternion.copy(I).slerp(qd,.80);JB.quaternion.copy(I).slerp(qd,.36);}
    }};
}
