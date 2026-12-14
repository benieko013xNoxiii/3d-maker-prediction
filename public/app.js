import*as M from"three";import{fromBlob as _n}from"geotiff";import*as N from"three";import{Tree as kn,TreePreset as Tn}from"@dgreenheck/ez-tree";var Ht=[{key:"payung",label:"Tajuk payung",base:"Ash Medium",w:.3,
mod:t=>{t.leaves.type="ash",t.branch.angle[1]=68,t.branch.angle[2]=70,t.branch.start[1]=.38,t.leaves.count=8,t.leaves.size*=1.35}},{key:"bulat",label:"\
Tajuk bulat",base:"Oak Medium",w:.25,mod:t=>{t.leaves.count=8,t.leaves.size*=1.3,t.leaves.tint=14215376}},{key:"lonjong",label:"Tajuk lonjong",base:"A\
spen Medium",w:.18,mod:t=>{t.leaves.type="ash",t.bark.type="oak",t.bark.tint=12101776,t.leaves.count=12,t.leaves.size*=1.5,t.leaves.tint=16777215}},{key:"\
kerucut",label:"Tajuk kerucut",base:"Pine Medium",w:.09,mod:t=>{t.leaves.count=12,t.branch.children[0]=38,t.leaves.size*=1.3}},{key:"semak",label:"Sem\
ak / bibit",base:"Bush 1",w:.18,mod:t=>{t.leaves.count=6,t.leaves.size*=1.25}}];function An(t){t.leaves.size*=Math.sqrt(t.leaves.count/Math.max(4,Math.
round(t.leaves.count*.55))),t.leaves.count=Math.max(4,Math.round(t.leaves.count*.55));let e=t.branch.levels;e>=3&&t.branch.children[String(e-1)]>3&&(t.
branch.children[String(e-1)]=3);for(let n in t.branch.sections)t.branch.sections[n]=Math.max(2,Math.round(t.branch.sections[n]*.45));for(let n in t.branch.
segments)t.branch.segments[n]=Math.max(3,Math.round(t.branch.segments[n]*.6))}function Bt(t){let e=Math.imul(t^2654435769,2246822507);return e^=e>>>13,
e=Math.imul(e,3266489909),e^=e>>>16,(e>>>0)/4294967296}var Yt=class{constructor(e,n,a){this.scene=e,this.renderer=n,this.hAt=a,this.models=[],this.ready=
!1,this.visible=!0,this.n=0,this.data=null,this.label="",this.near=[],this.imp=null,this.R0=19,this.R1=560,this.CAP0=60,this.CAP1=26e3,this.lim0=60,this.
lim1=26e3,this.last=new N.Vector3(1e9,0,0)}async build(){for(let e of Ht){let n=JSON.parse(JSON.stringify(Tn[e.base]));e.mod(n),An(n);let a=new kn;a.loadFromJson(
n);let o=new N.Box3().setFromObject(a),s=o.max.y-o.min.y,i=Math.max(o.max.x-o.min.x,o.max.z-o.min.z),r=(o.max.x+o.min.x)/2,l=(o.max.z+o.min.z)/2;for(let x of[
a.branchesMesh,a.leavesMesh])x.geometry.translate(-r,-o.min.y,-l),x.geometry.scale(1/s,1/s,1/s),x.geometry.computeBoundingSphere();let u=a.branchesMesh.
material,f=a.leavesMesh.material,p=new N.MeshLambertMaterial({map:u.map,color:u.color}),h=new N.MeshLambertMaterial({map:f.map,color:f.color,alphaTest:.5,
side:N.DoubleSide}),c=(a.branchesMesh.geometry.index.count+a.leavesMesh.geometry.index.count)/3;this.models.push({arch:e,tree:a,aspect:i/s,tris:c,bGeo:a.
branchesMesh.geometry,bMat:p,lGeo:a.leavesMesh.geometry,lMat:h})}await this.waitTextures(),this.makeImpostors();for(let e of this.models){let n=new N.InstancedMesh(
e.bGeo,e.bMat,this.CAP0),a=new N.InstancedMesh(e.lGeo,e.lMat,this.CAP0);for(let o of[n,a])o.count=0,o.castShadow=!0,o.receiveShadow=!0,o.frustumCulled=
!1,this.scene.add(o);this.near.push({b:n,l:a})}this.ready=!0}async waitTextures(){let e=[];for(let a of this.models)for(let o of[a.bMat,a.lMat])for(let s of[
"map","normalMap","aoMap"])o[s]&&e.push(o[s]);let n=performance.now();for(;performance.now()-n<8e3&&!e.every(a=>a.image&&(a.image.complete===void 0||a.
image.complete)&&(a.image.width||a.image.naturalWidth));)await new Promise(a=>setTimeout(a,50))}makeImpostors(){let e=this.models.length,n=256,a=new N.WebGLRenderTarget(
n*e,n,{samples:4});a.texture.generateMipmaps=!0,a.texture.minFilter=N.LinearMipmapLinearFilter;let o=new N.Scene;o.add(new N.HemisphereLight("#f2f7ff",
"#6a7552",2.6));let s=new N.DirectionalLight("#fff4e0",2.4);s.position.set(.4,1,1.2),o.add(s);let i=this.renderer,r=i.getClearColor(new N.Color),l=i.getClearAlpha(),
u=i.toneMapping;i.setRenderTarget(a),i.setClearColor(0,0),i.clear(),this.models.forEach((m,g)=>{let y=new N.Group;y.add(new N.Mesh(m.bGeo,m.bMat),new N.Mesh(
m.lGeo,m.lMat)),o.add(y);let v=Math.max(.5,m.aspect/2)*1.04,L=new N.OrthographicCamera(-v,v,1.02,-.02,-10,10);L.position.set(0,0,3),L.lookAt(0,0,0),m.
impW=v*2,m.impH=1.04,i.setViewport(g*n,0,n,n),i.setScissor(g*n,0,n,n),i.setScissorTest(!0),i.render(o,L),o.remove(y)}),i.setScissorTest(!1),i.setRenderTarget(
null),i.setClearColor(r,l),i.toneMapping=u,i.setViewport(0,0,i.domElement.width/i.getPixelRatio(),i.domElement.height/i.getPixelRatio());let f=new N.PlaneGeometry(
1,1);f.translate(0,.5,0);let p=f.clone();p.rotateY(Math.PI/2);let h=Sn([f,p]),c=new N.InstancedBufferAttribute(new Float32Array(this.CAP1),1);h.setAttribute(
"aArch",c);let x=new N.MeshLambertMaterial({map:a.texture,alphaTest:.42,side:N.DoubleSide,color:new N.Color(1.55,1.6,1.5)});x.onBeforeCompile=m=>{m.vertexShader=
`attribute float aArch;
`+m.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
 vMapUv.x = (vMapUv.x + aArch) / ${e}.0;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);")};let b=new N.InstancedMesh(
h,x,this.CAP1);b.count=0,b.frustumCulled=!1,b.castShadow=!0,b.receiveShadow=!1,b.customDepthMaterial=new N.MeshDepthMaterial({depthPacking:N.RGBADepthPacking,
map:a.texture,alphaTest:.42}),b.customDepthMaterial.onBeforeCompile=x.onBeforeCompile,this.scene.add(b),this.imp=b,this.impArch=c,this.atlas=a}plantInPolygons(e,n,a=4,o="\
ilustrasi",s=null){if(!e.length)return this.n=0,0;let i=1e18,r=1e18,l=-1e18,u=-1e18;for(let D of e)for(let C of D.rings)for(let[z,$]of C)z<i&&(i=z),$<
r&&(r=$),z>l&&(l=z),$>u&&(u=$);let f=Math.ceil((l-i)/a),p=Math.ceil((u-r)/a),h=document.createElement("canvas");h.width=f,h.height=p;let c=h.getContext(
"2d");c.fillStyle="#fff";for(let D of e){c.beginPath();for(let C of D.rings)C.forEach(([z,$],W)=>{let I=(z-i)/a,ot=(u-$)/a;W?c.lineTo(I,ot):c.moveTo(I,
ot)});c.fill("evenodd")}if(s){c.globalCompositeOperation="destination-out",c.lineCap="round",c.lineJoin="round";for(let D of s){c.lineWidth=(D.w+4)/a,
c.beginPath();for(let C=0;C<D.P.length;C+=2){let z=(D.P[C]-i)/a,$=(u-D.P[C+1])/a;C?c.lineTo(z,$):c.moveTo(z,$)}c.stroke()}c.globalCompositeOperation="\
source-over"}let x=c.getImageData(0,0,f,p).data,b=0;for(let D=3;D<x.length;D+=4)x[D]>127&&b++;let m=new Float32Array(b*6),g=Ht.reduce((D,C)=>D+C.w,0),
y=0,v=0;for(let D=0;D<p;D++)for(let C=0;C<f;C++,v++){if(x[v*4+3]<=127)continue;let z=Bt(v*7+1),$=Bt(v*7+2),W=Bt(v*7+3),I=Bt(v*7+4),ot=Bt(v*7+5),ft=i+(C+
.5+(z-.5)*.35)*a,Tt=u-(D+.5+($-.5)*.35)*a,[Nt,ce]=n(ft,Tt),ht=0,qt=W*g;for(;ht<Ht.length-1&&qt>Ht[ht].w;)qt-=Ht[ht].w,ht++;let de=Ht[ht].key==="semak"?
.8+I*2.2:2+Math.pow(I,1.6)*11;m[y++]=Nt,m[y++]=ce,m[y++]=de,m[y++]=ht,m[y++]=ot*Math.PI*2,m[y++]=z}this.data=m,this.n=b,this.label=o,this.spacing=a;let L=64,
S=1e18,k=1e18,P=-1e18,d=-1e18;for(let D=0;D<b;D++){let C=m[D*6],z=m[D*6+1];C<S&&(S=C),z<k&&(k=z),C>P&&(P=C),z>d&&(d=z)}let E=Math.floor((P-S)/L)+1,T=Math.
floor((d-k)/L)+1,j=new Uint32Array(E*T+1),B=new Uint32Array(b);for(let D=0;D<b;D++){let C=Math.floor((m[D*6+1]-k)/L)*E+Math.floor((m[D*6]-S)/L);B[D]=C,
j[C+1]++}for(let D=0;D<E*T;D++)j[D+1]+=j[D];let O=new Uint32Array(b),V=j.slice(0,E*T);for(let D=0;D<b;D++)O[V[B[D]]++]=D;return this.bins={B:L,bx0:S,bz0:k,
nbx:E,nbz:T,start:j,idx:O},this.last.set(1e9,0,0),b}setVisible(e){if(this.visible=e,!!this.ready){this.imp.visible=e;for(let n of this.near)n.b.visible=
e,n.l.visible=e}}update(e,n,a=!1){if(!this.ready||!this.n||!this.visible||!a&&e.distanceToSquared(this.last)<4)return;this.last.copy(e);let o=this.data,
s=this.bins,i=this.hAt,r=Math.max(0,e.y-i(e.x,e.z)),l=n?Math.max(0,this.R0-r*.6):this.R0,u=this.R1+r*1.5,f=new N.Matrix4,p=new N.Quaternion,h=new N.Vector3,
c=new N.Vector3,x=new N.Vector3(0,1,0),b=this.near.map(()=>0),m=0,g=Math.max(0,Math.floor((e.x-u-s.bx0)/s.B)),y=Math.min(s.nbx-1,Math.floor((e.x+u-s.bx0)/
s.B)),v=Math.max(0,Math.floor((e.z-u-s.bz0)/s.B)),L=Math.min(s.nbz-1,Math.floor((e.z+u-s.bz0)/s.B)),S=u*.45;for(let k=v;k<=L;k++)for(let P=g;P<=y;P++){
let d=k*s.nbx+P;for(let E=s.start[d];E<s.start[d+1];E++){let T=s.idx[E],j=T*6,B=o[j],O=o[j+1],V=B-e.x,D=O-e.z,C=Math.sqrt(V*V+D*D);if(C>u||C>S&&o[j+5]<
(C-S)/(u-S)*.7)continue;let z=o[j+2],$=o[j+3]|0,W=i(B,O)-.05;if(p.setFromAxisAngle(x,o[j+4]),h.set(B,W,O),C<l&&b[$]<this.lim0){c.set(z,z,z),f.compose(
h,p,c);let I=this.near[$];I.b.setMatrixAt(b[$],f),I.l.setMatrixAt(b[$],f),b[$]++}else if(m<this.lim1){let I=this.models[$];c.set(z*I.impW,z*I.impH,z*I.
impW),f.compose(h,p,c),this.imp.setMatrixAt(m,f),this.impArch.array[m]=$,m++}}}this.near.forEach((k,P)=>{k.b.count=k.l.count=b[P],k.b.instanceMatrix.needsUpdate=
k.l.instanceMatrix.needsUpdate=!0}),this.imp.count=m,this.imp.instanceMatrix.needsUpdate=!0,this.impArch.needsUpdate=!0,this.stats={near:b.reduce((k,P)=>k+
P,0),imp:m}}tick(){}collide(e,n){if(!this.n||!this.visible)return[e,n];let a=this.bins,o=this.data,s=Math.floor((e-a.bx0)/a.B),i=Math.floor((n-a.bz0)/
a.B);for(let r=i-1;r<=i+1;r++)for(let l=s-1;l<=s+1;l++){if(l<0||r<0||l>=a.nbx||r>=a.nbz)continue;let u=r*a.nbx+l;for(let f=a.start[u];f<a.start[u+1];f++){
let p=a.idx[f]*6;if(o[p+2]<2.5)continue;let h=.25+o[p+2]*.02,c=e-o[p],x=n-o[p+1],b=Math.hypot(c,x);b<h&&b>1e-4&&(e=o[p]+c/b*h,n=o[p+1]+x/b*h)}}return[
e,n]}};function Sn(t){let e=[],n=[],a=[],o=[],s=0;for(let r of t){let l=r.attributes.position,u=r.attributes.normal,f=r.attributes.uv;for(let p=0;p<l.
count;p++)e.push(l.getX(p),l.getY(p),l.getZ(p)),n.push(u.getX(p),u.getY(p),u.getZ(p)),a.push(f.getX(p),f.getY(p));for(let p=0;p<r.index.count;p++)o.push(
r.index.getX(p)+s);s+=l.count}let i=new N.BufferGeometry;return i.setAttribute("position",new N.Float32BufferAttribute(e,3)),i.setAttribute("normal",new N.Float32BufferAttribute(
n,3)),i.setAttribute("uv",new N.Float32BufferAttribute(a,2)),i.setIndex(o),i}import{fromCustomClient as Rn,BaseClient as Hn,BaseResponse as $n}from"geotiff";import{parseShp as Ln,parseDbf as Pn}from"shpjs";import jn from"proj4";
var Dn="832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com",$t="3D Maker Prediction",Nn="https://www.googleapis.com/auth/drive.r\
eadonly",ge="https://www.googleapis.com/drive/v3",Zt="application/vnd.google-apps.folder",Bn="+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs",X={token:null,
exp:0,headers:{},client:null,user:null,onExpired:null};function Ue(){return new Promise((t,e)=>{if(window.google&&google.accounts&&google.accounts.oauth2)
return t();let n=document.createElement("script");n.src="https://accounts.google.com/gsi/client",n.async=!0,n.onload=()=>t(),n.onerror=()=>e(new Error(
"Layanan login Google tidak bisa dimuat (cek internet)")),document.head.appendChild(n)})}async function Ge(){try{await Ue()}catch{}}function Xt(t=""){
return new Promise(async(e,n)=>{try{await Ue()}catch(a){return n(a)}X.client||(X.client=google.accounts.oauth2.initTokenClient({client_id:Dn,scope:Nn,
callback:()=>{}})),X.client.callback=a=>{if(a.error)return n(new Error(a.error_description||a.error));X.token=a.access_token,X.exp=Date.now()+(Number(
a.expires_in||3600)-60)*1e3,X.headers.Authorization="Bearer "+a.access_token,e(a)},X.client.error_callback=a=>n(new Error(a&&a.type==="popup_closed"?"\
Jendela login ditutup":a&&(a.message||a.type)||"Login gagal")),X.client.requestAccessToken({prompt:t})})}function be(){X.onExpired&&X.onExpired()}async function Fe(t,e={}){let n=new URL(ge+t);for(let[o,s]of Object.entries(e))s!=null&&n.searchParams.set(o,
s);let a=await fetch(n,{headers:X.headers});if(a.status===401)throw be(),new Error("Sesi login habis");if(!a.ok){let o=a.status+"";try{o=(await a.json()).
error.message}catch{}throw new Error("Drive: "+o)}return a.json()}async function Ke(){let t=await Fe("/about",{fields:"user(displayName,emailAddress)"});
return X.user=t.user,t.user}async function We(t){let e=[],n;do{let a=await Fe("/files",{q:t,pageToken:n,pageSize:1e3,supportsAllDrives:!0,includeItemsFromAllDrives:!0,
fields:"nextPageToken,files(id,name,mimeType,size,modifiedTime)"});e.push(...a.files),n=a.nextPageToken}while(n);return e}var Ct=t=>We(`'${t}' in pare\
nts and trashed=false`);async function ye(t){let e=await fetch(`${ge}/files/${t.id}?alt=media&supportsAllDrives=true`,{headers:X.headers});if(e.status===
401)throw be(),new Error("Sesi login habis");if(!e.ok)throw new Error(`Gagal mengunduh ${t.name} (${e.status})`);return e.arrayBuffer()}var Cn=/^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
async function we(){let t=await We(`name='${$t}' and mimeType='${Zt}' and trashed=false`);if(!t.length)throw new Error(`Folder "${$t}" tidak ditemukan\
 di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);let e=null;for(let n of t){let a=await Ct(n.id),o=a.filter(s=>s.mimeType===Zt&&Cn.
test(s.name));o.length&&(!e||o.length>e.sites.length)&&(e={root:n,kids:a,sites:o})}if(!e)throw new Error(`Folder "${$t}" ditemukan, tapi tidak berisi \
folder site (BMO1, BMO2, GMO, LMO, SMO).`);return e.sites.sort((n,a)=>n.name.localeCompare(a.name)),e}async function Je(t){let e=(await Ct(t.id)).filter(
a=>a.mimeType===Zt),n={};return await Promise.all(e.map(async a=>{n[a.name]=(await Ct(a.id)).filter(o=>o.mimeType!==Zt)})),n}var me=class extends $n{constructor(e,n){
super(),this.r=e,this.cr=n}get status(){return this.r.status}getHeader(e){let n=e.toLowerCase(),a=this.r.headers.get(n);return n==="content-range"?a||
this.cr:n==="content-type"?a||"application/octet-stream":a||void 0}async getData(){return this.r.arrayBuffer()}},pe=class extends Hn{constructor(e){super(
`${ge}/files/${e.id}?alt=media&supportsAllDrives=true`),this.size=Number(e.size||0)}async request({headers:e={},signal:n}={}){let a=await fetch(this.url,
{headers:{...e,...X.headers},signal:n});a.status===401&&be();let o,s=/bytes=(\d+)-(\d+)/.exec(e.Range||e.range||"");return s&&a.status===206&&this.size&&
(o=`bytes ${s[1]}-${Math.min(+s[2],this.size-1)}/${this.size}`),new me(a,o)}};function xe(t){return Rn(new pe(t),{blockSize:128*1024,cacheSize:300})}function Qt(t){
let e={};for(let n of t){let a=/^(.*)\.(shp|dbf|prj|cpg)$/i.exec(n.name);a&&((e[a[1]]=e[a[1]]||{})[a[2].toLowerCase()]=n)}return Object.entries(e).filter(
([,n])=>n.shp).map(([n,a])=>({base:n,...a}))}function zn(t){if(!t)return null;let e=t.toUpperCase();if(e.includes("PROJCS")&&/UTM[_ ]ZONE[_ ]50N|ZONE 50N/.
test(e))return null;try{let n=jn(t,Bn);return a=>n.forward(a)}catch{return null}}function Oe(t,e){let n=a=>typeof a[0]=="number"?e(a):a.map(n);return{
...t,coordinates:n(t.coordinates)}}var In=t=>{let e=!0,n=a=>{typeof a[0]=="number"?Math.abs(a[0])<1e8&&Math.abs(a[1])<1e8||(e=!1):a.forEach(n)};return n(
t.coordinates),e};async function te(t,e=ye){let[n,a,o,s]=await Promise.all([t.shp,t.dbf,t.prj,t.cpg].map(p=>p?e(p):null)),i=o?new TextDecoder().decode(
o):null,r=Ln(n),l=a?Pn(a,s?new TextDecoder().decode(s):void 0):[],u=zn(i),f=[];return r.forEach((p,h)=>{if(!p||!p.coordinates)return;let c={type:p.type,
coordinates:p.coordinates};c=Oe(c,x=>[x[0],x[1]]),u&&(c=Oe(c,u)),In(c)&&f.push({geometry:c,properties:l[h]||{}})}),{name:t.base,feats:f,crsNote:i?u?"d\
iubah ke UTM 50N":"UTM 50N":"tanpa .prj (dianggap UTM 50N)"}}function Ve(t){let e=/^(\d{4})_(\d{4})/.exec(t);if(e)return{key:e[1]+"-"+e[2],label:`${e[1]}\
\u2013${e[2]}`,sort:+e[2]*100+12};if(e=/^(\d{2})(\d{2})[_\s-]/.exec(t),e&&+e[2]>=1&&+e[2]<=12){let n=2e3+ +e[1];return{key:e[1]+e[2],label:`${["Jan","\
Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][+e[2]-1]} ${n}`,sort:n*100+ +e[2]}}return{key:t,label:t,sort:0}}var nn="v03.5",H=t=>document.getElementById(t),J=(t,e,n)=>Math.max(e,Math.min(n,t)),_=(t,e=1)=>Number(t).toLocaleString("id-ID",{minimumFractionDigits:e,
maximumFractionDigits:e}),rt=[62,74,60],ct=25;async function Se(t){return Re(await _n(t),t.name,t.size)}async function Re(t,e,n){let a=await t.getImageCount(),
o=[];for(let m=0;m<a;m++)o.push(await t.getImage(m));let s=o[0],i=(m,g)=>{try{return m.fileDirectory.getValue(g)}catch{return}},[r,l]=s.getOrigin(),[u,
f]=s.getResolution(),p=s.getWidth(),h=s.getHeight(),c={minx:r,maxy:l,maxx:r+p*u,miny:l+h*f},x=o.filter(m=>!((i(m,"NewSubfileType")||0)&4)).map(m=>({im:m,
w:m.getWidth(),h:m.getHeight(),res:u*p/m.getWidth()})).sort((m,g)=>m.res-g.res),b=s.getGeoKeys()||{};return{name:e,size:n,bounds:c,res:u,W:p,H:h,levels:x,
spp:s.getSamplesPerPixel(),nodata:s.getGDALNoData(),epsg:b.ProjectedCSTypeGeoKey||b.GeographicTypeGeoKey||null}}function an(t,e){let n=t.levels[0];for(let a of t.
levels)a.res<=e*1.01&&(n=a);return n}function on(t,e,n,a,o,s,i){let r=t.bounds,l=Math.floor((n-r.minx)/e.res)-i,u=Math.ceil((o-r.minx)/e.res)+i,f=Math.
floor((r.maxy-s)/e.res)-i,p=Math.ceil((r.maxy-a)/e.res)+i;return{c0:l,r0:f,c1:u,r1:p,cc0:J(l,0,e.w),cr0:J(f,0,e.h),cc1:J(u,0,e.w),cr1:J(p,0,e.h)}}function qe(t){
return{...t,kind:"file",async heights(e,n,a,o,s,i){let r=(a-e)/(s-1),l=(o-n)/(i-1),u=an(t,Math.min(r,l)),f=on(t,u,e,n,a,o,2),p=new Float32Array(s*i),h=new Uint8Array(
s*i);if(f.cc1<=f.cc0||f.cr1<=f.cr0)return{h:p,ok:h};let c=await u.im.readRasters({window:[f.cc0,f.cr0,f.cc1,f.cr1],interleave:!0,samples:[0]}),x=f.cc1-
f.cc0,b=f.cr1-f.cr0,m=t.nodata,g=y=>y===m||y!==y||y<-1e3||y>9e3;for(let y=0;y<i;y++){let v=o-y*l,L=(t.bounds.maxy-v)/u.res-.5-f.cr0;for(let S=0;S<s;S++){
let k=e+S*r,P=(k-t.bounds.minx)/u.res-.5-f.cc0,d=J(Math.floor(P),0,x-2),E=J(Math.floor(L),0,b-2),T=J(P-d,0,1),j=J(L-E,0,1),B=E*x+d,O=c[B],V=c[B+1],D=c[B+
x],C=c[B+x+1],z=y*s+S;if(!(P<-.5||L<-.5||P>x-.5||L>b-.5))if(!g(O)&&!g(V)&&!g(D)&&!g(C))p[z]=(O*(1-T)+V*T)*(1-j)+(D*(1-T)+C*T)*j,h[z]=1;else{let $=[[O,
(1-T)*(1-j)],[V,T*(1-j)],[D,(1-T)*j],[C,T*j]].filter(W=>!g(W[0])).sort((W,I)=>I[1]-W[1]);$.length&&$[0][1]>.2&&(p[z]=$[0][0],h[z]=1)}}}return{h:p,ok:h}}}}
function Ye(t){return{...t,kind:"file",async image(e,n,a,o,s,i){let r=an(t,Math.min((a-e)/s,(o-n)/i)),l=on(t,r,e,n,a,o,1),u=document.createElement("ca\
nvas");u.width=s,u.height=i;let f=u.getContext("2d");if(f.fillStyle=`rgb(${rt})`,f.fillRect(0,0,s,i),l.cc1<=l.cc0||l.cr1<=l.cr0)return u;let p=await r.
im.readRGB({window:[l.cc0,l.cr0,l.cc1,l.cr1],interleave:!0}),h=l.cc1-l.cc0,c=l.cr1-l.cr0,x=document.createElement("canvas");x.width=h,x.height=c;let b=x.
getContext("2d"),m=b.createImageData(h,c),g=m.data;for(let k=0,P=0;k<h*c;k++,P+=3){let d=p[P],E=p[P+1],T=p[P+2];d+E+T<14?(g[k*4]=rt[0],g[k*4+1]=rt[1],
g[k*4+2]=rt[2]):(g[k*4]=d,g[k*4+1]=E,g[k*4+2]=T),g[k*4+3]=255}b.putImageData(m,0,0);let y=(e-t.bounds.minx)/r.res-l.cc0,v=(t.bounds.maxy-o)/r.res-l.cr0,
L=(a-e)/r.res,S=(o-n)/r.res;return f.imageSmoothingQuality="high",f.drawImage(x,y,v,L,S,0,0,s,i),u}}}function Mt(t,e){let n=t*374761393+e*668265263|0;
return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function sn(t,e){let n=Math.floor(t),a=Math.floor(e),o=t-n,s=e-a,i=o*o*(3-2*o),r=s*s*(3-2*s);
return(Mt(n,a)*(1-i)+Mt(n+1,a)*i)*(1-r)+(Mt(n,a+1)*(1-i)+Mt(n+1,a+1)*i)*r}function zt(t,e,n=4){let a=0,o=.5,s=1;for(let i=0;i<n;i++)a+=o*sn(t*s,e*s),s*=
2.03,o*=.5;return a}function On(){let a=[];for(let h=0;h<16;h++)a.push([500300+Mt(h,1)*2600,100300+Mt(h,2)*2600,160+Mt(h,3)*260]);let o=(h,c,x=200)=>a.
some(([b,m,g])=>Math.hypot(h-b,c-m)<g+x),s=(h,c)=>o(h,c,0),i=[501700,101500],r=(h,c)=>{let x=(h-5e5)/1100,b=(c-1e5)/1100,m=150*zt(x,b)+55*Math.pow(1-Math.
abs(zt(x*2.1+3,b*2.1,3)*2-1),2)+8*zt((h-5e5)/120,(c-1e5)/120,3),g=Math.hypot(h-i[0],c-i[1]);if(g<520){let y=Math.pow(1-g/520,1.1)*85;m-=y;let v=Math.floor(
m/8)*8;m=v+(m-v)*.12}return m},l={kind:"demo",name:"DUMMY_DTM (prosedural)",bounds:{minx:5e5,miny:1e5,maxx:503200,maxy:103200},res:1,epsg:32650,nodata:-9999,
spp:1,async heights(h,c,x,b,m,g){let y=new Float32Array(m*g),v=new Uint8Array(m*g),L=(x-h)/(m-1),S=(b-c)/(g-1);for(let k=0;k<g;k++)for(let P=0;P<m;P++){
let d=h+P*L,E=b-k*S;o(d,E)&&(y[k*m+P]=r(d,E),v[k*m+P]=1)}return{h:y,ok:v}}},u={kind:"demo",name:"DUMMY_Ortho (prosedural)",bounds:l.bounds,res:.5,spp:3,
async image(h,c,x,b,m,g){let y=document.createElement("canvas");y.width=m,y.height=g;let v=y.getContext("2d"),L=v.createImageData(m,g),S=L.data,k=(x-h)/
m,P=(b-c)/g;for(let d=0;d<g;d++)for(let E=0;E<m;E++){let T=h+(E+.5)*k,j=b-(d+.5)*P,B=(d*m+E)*4;if(!o(T,j)){S[B]=rt[0],S[B+1]=rt[1],S[B+2]=rt[2],S[B+3]=
255;continue}let O=zt(T/60,j/60,3),V=sn(T/1.5,j/1.5),D=J((zt(T/400+7,j/400)-.5)*5+(Math.hypot(T-i[0],j-i[1])<560?1:0),0,1),C=[38+45*O+18*V,78+55*O+20*
V,34+22*O+10*V],z=[150+40*V,128+34*V,102+28*V];for(let $=0;$<3;$++)S[B+$]=C[$]*(1-D)+z[$]*D;S[B+3]=255}return v.putImageData(L,0,0),y}},f=(h,c,x)=>{let b=[];
for(let m=0;m<=48;m++)b.push([h+x*Math.cos(m/48*2*Math.PI),c+x*Math.sin(m/48*2*Math.PI)]);return b},p={name:"DUMMY_batas",features:[...a.map(([h,c,x],b)=>({
jenis:"jamrek",rings:[f(h,c,x)],props:b%3?{NAMA_AREA:`Blok Contoh ${b+1}`,TAHUN_TANA:2017+b%8,JENIS_TANA:"Sengon Laut, Johar, Kayu Putih"}:{NAMA_AREA:`\
Blok Contoh ${b+1}`,TAHUN_TANA:2024,SENGON_LAU:900+b*37,JOHAR:700+b*21,KAYU_PUTIH:400+b*13,GEMPOL:120}}))]};return{dtm:l,ortho:u,batas:p,jam:s}}var it=new M.WebGLRenderer(
{antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});it.setPixelRatio(Math.min(devicePixelRatio,1.5));it.setSize(innerWidth,innerHeight);
it.toneMapping=M.ACESFilmicToneMapping;it.toneMappingExposure=1;it.shadowMap.enabled=!0;it.shadowMap.type=M.PCFSoftShadowMap;document.body.prepend(it.
domElement);var nt=new M.Scene,je=new M.Color("#c9dbe3");nt.fog=new M.Fog(je,700,3800);nt.background=je;var at=new M.PerspectiveCamera(65,innerWidth/innerHeight,
.1,12e3);at.rotation.order="YXZ";var rn=it.capabilities.getMaxAnisotropy(),Un=(()=>{let e=document.createElement("canvas");e.width=e.height=512;let n=e.
getContext("2d"),a=n.createImageData(512,512),o=(i,r,l)=>{let u=Math.floor(i),f=Math.floor(r),p=i-u,h=r-f,c=p*p*(3-2*p),x=h*h*(3-2*h),b=(m,g)=>Mt((m%l+
l)%l,(g%l+l)%l);return(b(u,f)*(1-c)+b(u+1,f)*c)*(1-x)+(b(u,f+1)*(1-c)+b(u+1,f+1)*c)*x};for(let i=0;i<512;i++)for(let r=0;r<512;r++){let l=0,u=.5,f=8;for(let x=0;x<
5;x++)l+=u*o(r/512*f,i/512*f,f),f*=2,u*=.5;let p=Mt(r,i)*.25,h=J(.35+l*.55+p,0,1)*255,c=(i*512+r)*4;a.data[c]=h,a.data[c+1]=h,a.data[c+2]=h,a.data[c+3]=
255}n.putImageData(a,0,0);let s=new M.CanvasTexture(e);return s.wrapS=s.wrapT=M.RepeatWrapping,s.anisotropy=8,s})();function He(t){return t.onBeforeCompile=
e=>{e.uniforms.detailMap={value:Un},e.vertexShader=`varying vec3 vWPos;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform sampler2D detailMap; varying vec3 vWPos;
`+e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`)},t}{let t=new M.SphereGeometry(9e3,32,16),e=new M.ShaderMaterial({side:M.BackSide,
depthWrite:!1,fog:!1,uniforms:{top:{value:new M.Color("#4f8fcc")},hor:{value:je},sun:{value:new M.Vector3(.45,.62,.35).normalize()}},vertexShader:"var\
ying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 top; unifo\
rm vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); f\
loat s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}"}),n=new M.Mesh(t,e);n.
renderOrder=-1,nt.add(n),nt.userData.sky=n}nt.add(new M.HemisphereLight("#eaf4ff","#5c5240",1.3));var Q=new M.DirectionalLight("#fff1d6",2.1);Q.castShadow=
!0;Q.shadow.mapSize.set(2048,2048);Q.shadow.bias=-4e-4;Q.shadow.normalBias=.6;Object.assign(Q.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,
far:900});var Gn=new M.Vector3(.45,.62,.35).normalize();nt.add(Q,Q.target);var R=null,Y=null,q={base:null,tiles:new Map,active:[],queue:0,loaded:0},kt=(t,e)=>[
t-R.cx,R.cy-e],Rt=(t,e)=>[t+R.cx,R.cy-e],F=256,Lt=[{dist:260,seg:128,tex:512},{dist:900,seg:64,tex:256},{dist:2800,seg:32,tex:128}];function Fn(t,e,n,a){
let o=Float32Array.from(t),s=Uint8Array.from(e),i=0;for(let r=0;r<e.length;r++)i|=e[r];if(!i)return o;for(let r=0;r<400;r++){let l=0,u=Float32Array.from(
o),f=Uint8Array.from(s);for(let p=0;p<a;p++)for(let h=0;h<n;h++){let c=p*n+h;if(s[c])continue;let x=0,b=0;h>0&&s[c-1]&&(x+=o[c-1],b++),h<n-1&&s[c+1]&&
(x+=o[c+1],b++),p>0&&s[c-n]&&(x+=o[c-n],b++),p<a-1&&s[c+n]&&(x+=o[c+n],b++),b&&(u[c]=x/b,f[c]=1,l++)}if(o.set(u),s.set(f),!l)break}return o}async function Kn(t){
let e=R.dtm.bounds,n=e.maxx-e.minx,a=e.maxy-e.miny,o=Math.max(8,Math.max(n,a)/420),s=Math.ceil(n/o)+1,i=Math.ceil(a/o)+1;t("Membaca DTM ringkas\u2026");
let{h:r,ok:l}=await R.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,s,i),u=1e9,f=-1e9,p=0;for(let $=0;$<r.length;$++)l[$]&&(p++,r[$]<u&&(u=r[$]),r[$]>f&&(f=
r[$]));if(!p)throw new Error("DTM tidak berisi nilai elevasi yang valid.");let h=Fn(r,l,s,i),c=n/(s-1),x=a/(i-1);t("Membaca foto udara ringkas\u2026");
let b=2048,m=n>=a?b:Math.round(b*n/a),g=n>=a?Math.round(b*a/n):b,y;R.ortho?y=await R.ortho.image(e.minx,e.miny,e.maxx,e.maxy,m,g):y=Wn(h,l,s,i,u,f,m,g);
let v=new Float32Array(s*i*3),L=new Float32Array(s*i*2);for(let $=0;$<i;$++)for(let W=0;W<s;W++){let I=$*s+W,[ot,ft]=kt(e.minx+W*c,e.maxy-$*x);v[I*3]=
ot,v[I*3+1]=h[I]-.4,v[I*3+2]=ft,L[I*2]=W/(s-1),L[I*2+1]=1-$/(i-1)}let S=new Uint32Array((s-1)*(i-1)*6),k=0;for(let $=0;$<i-1;$++)for(let W=0;W<s-1;W++){
let I=$*s+W,ot=I+1,ft=I+s,Tt=ft+1;S[k++]=I,S[k++]=ft,S[k++]=ot,S[k++]=ot,S[k++]=ft,S[k++]=Tt}let P=new M.BufferGeometry;P.setAttribute("position",new M.BufferAttribute(
v,3)),P.setAttribute("uv",new M.BufferAttribute(L,2)),P.setIndex(new M.BufferAttribute(S,1)),P.computeVertexNormals();let d=new M.CanvasTexture(y);d.colorSpace=
M.SRGBColorSpace,d.anisotropy=rn;let E=Math.ceil(n/F),T=Math.ceil(a/F),j=new Uint8Array(E*T),B=new M.DataTexture(j,E,T,M.RedFormat,M.UnsignedByteType);
B.magFilter=B.minFilter=M.NearestFilter,B.needsUpdate=!0;let O=new M.MeshStandardMaterial({map:d,roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:3,
polygonOffsetUnits:6});O.onBeforeCompile=$=>{$.uniforms.tileMask={value:B},$.uniforms.tileInfo={value:new M.Vector4(R.cx-e.minx,R.cy-e.miny,E,T)},$.vertexShader=
`varying vec3 vBW;
`+$.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vBW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),$.fragmentShader=`uniform sampler2D tileMask; uniform vec4 tileInfo; varying vec3 vBW;
`+$.fragmentShader.replace("void main() {",`void main() {
      vec2 ti = floor(vec2(vBW.x + tileInfo.x, tileInfo.y - vBW.z) / ${F}.0);
      if (ti.x >= 0.0 && ti.y >= 0.0 && ti.x < tileInfo.z && ti.y < tileInfo.w && texture2D(tileMask, (ti + 0.5) / tileInfo.zw).r > 0.5) discard;`)};let V=new M.Mesh(
P,O);nt.add(V);let D=new M.Mesh(new M.PlaneGeometry(6e4,6e4),new M.MeshStandardMaterial({color:new M.Color(`rgb(${rt})`),roughness:1}));D.rotation.x=-Math.
PI/2,D.position.y=u-2,nt.add(D),q.base={nx:s,ny:i,sx:c,sy:x,h,ok:l,zmin:u,zmax:f,canvas:y,mesh:V,cellArea:c*x,nOk:p,maskData:j,maskTex:B,ntx:E};let C=Math.
ceil(n/F),z=Math.ceil(a/F);for(let $=0;$<z;$++)for(let W=0;W<C;W++){let I=e.minx+W*F,ot=e.miny+$*F,ft=Math.floor((I-e.minx)/c),Tt=Math.ceil((I+F-e.minx)/
c),Nt=Math.floor((e.maxy-ot-F)/x),ce=Math.ceil((e.maxy-ot)/x),ht=!1;for(let ue=Math.max(0,Nt-1);ue<=Math.min(i-1,ce+1)&&!ht;ue++)for(let he=Math.max(0,
ft-1);he<=Math.min(s-1,Tt+1);he++)if(l[ue*s+he]){ht=!0;break}if(!ht)continue;let[qt,de]=kt(I+F/2,ot+F/2),fe={key:W+","+$,ti:W,tj:$,e0:I,n0:ot,cx:qt,cz:de,
lod:-1,want:-1,loading:!1,mesh:null,h:null,seg:0};q.tiles.set(fe.key,fe),q.active.push(fe)}}function Wn(t,e,n,a,o,s,i,r){let l=document.createElement(
"canvas");l.width=i,l.height=r;let u=l.getContext("2d"),f=document.createElement("canvas");f.width=n,f.height=a;let p=f.getContext("2d"),h=p.createImageData(
n,a);for(let c=0;c<a;c++)for(let x=0;x<n;x++){let b=c*n+x,m=b*4;if(!e[b]){h.data[m]=rt[0],h.data[m+1]=rt[1],h.data[m+2]=rt[2],h.data[m+3]=255;continue}
let g=(t[b]-o)/Math.max(1,s-o),y=t[Math.min(b+1,t.length-1)]-t[Math.max(b-1,0)],v=t[Math.min(b+n,t.length-1)]-t[Math.max(b-n,0)],L=J(.8-(y-v)*.02,.4,1.2);
h.data[m]=(110+90*g)*L,h.data[m+1]=(140+40*(1-g))*L,h.data[m+2]=(80+30*g)*L,h.data[m+3]=255}return p.putImageData(h,0,0),u.imageSmoothingEnabled=!0,u.
drawImage(f,0,0,i,r),l}function ln(t,e){let n=q.base,a=R.dtm.bounds,o=J((t-a.minx)/n.sx,0,n.nx-1.001),s=J((a.maxy-e)/n.sy,0,n.ny-1.001),i=o|0,r=s|0,l=o-
i,u=s-r,f=r*n.nx+i;return(n.h[f]*(1-l)+n.h[f+1]*l)*(1-u)+(n.h[f+n.nx]*(1-l)+n.h[f+n.nx+1]*l)*u}function Jn(t,e){let n=R.dtm.bounds,a=q.tiles.get(Math.
floor((t-n.minx)/F)+","+Math.floor((e-n.miny)/F));if(a&&a.h){let o=a.seg,s=F/o,i=o+1,r=J((t-a.e0)/s,0,o-1e-4),l=J((a.n0+F-e)/s,0,o-1e-4),u=r|0,f=l|0,p=r-
u,h=l-f,c=f*i+u;return(a.h[c]*(1-p)+a.h[c+1]*p)*(1-h)+(a.h[c+i]*(1-p)+a.h[c+i+1]*p)*h}return ln(t,e)}var st=(t,e)=>{let[n,a]=Rt(t,e);return Jn(n,a)};function ne(t,e){
let a=(st(t+2,e)-st(t-2,e))/4,o=(st(t,e+2)-st(t,e-2))/4;return Math.atan(Math.hypot(a,o))*180/Math.PI}function ae(t,e){let n=q.base,a=R.dtm.bounds,o=Math.
round((t-a.minx)/n.sx),s=Math.round((a.maxy-e)/n.sy);return o>=0&&s>=0&&o<n.nx&&s<n.ny&&!!n.ok[s*n.nx+o]}var cn=He(new M.MeshStandardMaterial({color:"\
#b9a37f",roughness:1,side:M.DoubleSide,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));function dn(t){let e=R.dtm.bounds,n=new Map,a=[];
t.forEach((o,s)=>{let i=o.coords,r=[];for(let f=0;f<i.length-1;f++){let[p,h]=i[f],[c,x]=i[f+1],b=Math.max(1,Math.ceil(Math.hypot(c-p,x-h)/2));for(let m=0;m<
b;m++)r.push(p+(c-p)*m/b,h+(x-h)*m/b)}let l=i[i.length-1];r.push(l[0],l[1]);let u=new Float64Array(r);a.push({P:u,w:o.width||7});for(let f=0;f<u.length;f+=
2){let p=Math.floor((u[f]-e.minx)/F)+","+Math.floor((u[f+1]-e.miny)/F),h=n.get(p);h||(h=new Set,n.set(p,h)),h.add(s)}}),R.roads=a,R.roadBins=n}function Vn(t,e,n){
let a=R.roadBins&&R.roadBins.get(t.key);if(!a)return null;let o=F/n,s=n+1,i=t.e0,r=t.n0,l=2,u=(m,g)=>{let y=J((m-i)/o,0,n-1e-4),v=J((r+F-g)/o,0,n-1e-4),
L=y|0,S=v|0,k=y-L,P=v-S,d=S*s+L;return(e[d]*(1-k)+e[d+1]*k)*(1-P)+(e[d+s]*(1-k)+e[d+s+1]*k)*P},f=[],p=[],h=[];for(let m of a){let{P:g,w:y}=R.roads[m],
v=[],L=()=>{if(v.length>=2){let S=f.length/3,k=0,P=null;for(let d=0;d<v.length;d++){let E=u(v[d][0],v[d][1]),T=d&&Math.abs(E-P)>.6*Math.max(1,Math.hypot(
v[d][0]-v[d-1][0],v[d][1]-v[d-1][1]));P=E;let[j,B]=v[d],[O,V]=v[Math.max(0,d-1)],[D,C]=v[Math.min(v.length-1,d+1)],z=D-O,$=C-V,W=Math.hypot(z,$)||1;z/=
W,$/=W,d&&(k+=Math.hypot(j-v[d-1][0],B-v[d-1][1]));for(let I of[1,-1]){let ot=j-$*y/2*I,ft=B+z*y/2*I,[Tt,Nt]=kt(ot,ft);f.push(Tt,E+.12,Nt),p.push(I>0?
0:1,k/y)}if(d&&!T){let I=S+(d-1)*2;h.push(I,I+1,I+2,I+1,I+3,I+2)}}}v=[]};for(let S=0;S<g.length;S+=2){let k=g[S],P=g[S+1];k>=i-l&&k<=i+F+l&&P>=r-l&&P<=
r+F+l?v.push([k,P]):v.length&&(v.push([k,P]),L())}L()}if(!h.length)return null;let c=new M.BufferGeometry;c.setAttribute("position",new M.Float32BufferAttribute(
f,3)),c.setAttribute("uv",new M.Float32BufferAttribute(p,2));let x=new Float32Array(f.length);for(let m=1;m<x.length;m+=3)x[m]=1;c.setAttribute("norma\
l",new M.BufferAttribute(x,3)),c.setIndex(h);let b=new M.Mesh(c,cn);return b.receiveShadow=!0,b.renderOrder=1,b}function $e(t){nt.remove(t),t.traverse(
e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material!==cn&&(e.material.map&&e.material.map.dispose(),e.material.dispose())})}async function qn(t,e){
let n=Lt[e],a=n.seg,o=a+1,s=t.e0,i=t.n0,[r,l]=await Promise.all([R.dtm.heights(s,i,s+F,i+F,o,o),R.ortho?R.ortho.image(s,i,s+F,i+F,n.tex,n.tex):null]),
u=r.h;for(let d=0;d<o;d++)for(let E=0;E<o;E++){let T=d*o+E;r.ok[T]||(u[T]=ln(s+E*F/a,i+F-d*F/a)-.3)}let f=o*o+4*o,p=new Float32Array(f*3),h=new Float32Array(
f*2),c=R.ortho?null:new Float32Array(f*3),x=F/a,b=(d,E,T,j)=>{let[B,O]=kt(s+E*x,i+F-T*x);p[d*3]=B,p[d*3+1]=j,p[d*3+2]=O,h[d*2]=E/a,h[d*2+1]=1-T/a};for(let d=0;d<
o;d++)for(let E=0;E<o;E++)b(d*o+E,E,d,u[d*o+E]);let m=[];for(let d=0;d<o;d++)m.push([d,0]);for(let d=0;d<o;d++)m.push([a,d]);for(let d=a;d>=0;d--)m.push(
[d,a]);for(let d=a;d>=0;d--)m.push([0,d]);let g=[];for(let d=0;d<a;d++)for(let E=0;E<a;E++){let T=d*o+E,j=T+1,B=T+o,O=B+1;g.push(T,B,j,j,B,O)}let y=o*
o,v=[];for(let d=0;d<m.length&&y<f;d++){let[E,T]=m[d];b(y,E,T,u[T*o+E]-6),v.push([T*o+E,y]),y++}for(let d=0;d<v.length-1;d++){let[E,T]=v[d],[j,B]=v[d+
1];g.push(E,T,j,j,T,B)}let L=new M.BufferGeometry;L.setAttribute("position",new M.BufferAttribute(p.subarray(0,y*3),3)),L.setAttribute("uv",new M.BufferAttribute(
h.subarray(0,y*2),2)),L.setIndex(g);let S=new Float32Array(y*3);for(let d=0;d<o;d++)for(let E=0;E<o;E++){let T=u[d*o+Math.max(0,E-1)],j=u[d*o+Math.min(
a,E+1)],B=u[Math.max(0,d-1)*o+E],O=u[Math.min(a,d+1)*o+E],V=(j-T)/(((E>0)+(E<a))*x),D=(O-B)/(((d>0)+(d<a))*x),C=Math.hypot(V,1,D),z=(d*o+E)*3;S[z]=-V/
C,S[z+1]=1/C,S[z+2]=-D/C}for(let[d,E]of v)S[E*3]=S[d*3],S[E*3+1]=S[d*3+1],S[E*3+2]=S[d*3+2];L.setAttribute("normal",new M.BufferAttribute(S,3));let k;
if(l){let d=new M.CanvasTexture(l);d.colorSpace=M.SRGBColorSpace,d.anisotropy=rn,d.wrapS=d.wrapT=M.ClampToEdgeWrapping,k=He(new M.MeshStandardMaterial(
{map:d,roughness:1,metalness:0}))}else{let d=q.base,E=new M.Color,T=new Float32Array(y*3);for(let j=0;j<y;j++){let B=(p[j*3+1]-d.zmin)/Math.max(1,d.zmax-
d.zmin);E.setRGB(.43+.35*B,.55-.15*B,.31+.1*B,M.SRGBColorSpace),T[j*3]=E.r,T[j*3+1]=E.g,T[j*3+2]=E.b}L.setAttribute("color",new M.BufferAttribute(T,3)),
k=He(new M.MeshStandardMaterial({vertexColors:!0,roughness:1}))}let P=new M.Mesh(L,k);if(P.receiveShadow=!0,e<=1&&R.roads){let d=Vn(t,u,a);d&&P.add(d)}
return{mesh:P,h:u,seg:a}}function fn(t,e){let n=q.base;!n||!n.maskData||(n.maskData[t.tj*n.ntx+t.ti]=e,n.maskTex.needsUpdate=!0)}function Yn(t){t.mesh&&
($e(t.mesh),t.mesh=null,t.h=null,t.lod=-1,fn(t,0))}var _t=0,Zn=3;function Ft(){if(!q.base)return;let t=w.x,e=w.z,a=1+(w.fly?Math.max(0,w.y-st(t,e)):0)/
250,o=[];for(let s of q.active){let i=Math.max(0,Math.hypot(s.cx-t,s.cz-e)-F*.7),r=-1;for(let l=0;l<Lt.length;l++)if(i<Lt[l].dist*a){r=l;break}s.want=
r,r<0&&s.mesh&&i>Lt[Lt.length-1].dist*a*1.15&&Yn(s),r>=0&&r!==s.lod&&!s.loading&&!(s.failAt&&performance.now()-s.failAt<8e3)&&o.push([i,s])}o.sort((s,i)=>s[0]-
i[0]),q.queue=o.length;for(let[,s]of o){if(_t>=Zn)break;let i=s.want;s.loading=!0,_t++,qn(s,i).then(r=>{if(_t--,s.loading=!1,s.want<0){$e(r.mesh);return}
let l=s.mesh;s.mesh=r.mesh,s.h=r.h,s.seg=r.seg,s.lod=i,nt.add(r.mesh),l&&$e(l),q.loaded++,fn(s,255)}).catch(r=>{_t--,s.loading=!1,s.failAt=performance.
now(),console.error("Petak gagal dimuat",s.key,r)})}}function Ze(t,e){let n=[];for(let a of t.features||[]){let o=a.geometry;if(!o)continue;let s=a.properties||
{},i=String(s.jenis||s.JENIS||s.type||"batas"),r=o.type==="Polygon"?[o.coordinates]:o.type==="MultiPolygon"?o.coordinates:[];for(let l of r)n.push({jenis:i,
rings:l,props:s})}return{name:e,features:n}}function Me(t){for(let e of t.features){e.bb=[1e18,1e18,-1e18,-1e18];for(let[n,a]of e.rings[0])e.bb[0]=Math.
min(e.bb[0],n),e.bb[1]=Math.min(e.bb[1],a),e.bb[2]=Math.max(e.bb[2],n),e.bb[3]=Math.max(e.bb[3],a)}t.kinds=[...new Set(t.features.map(e=>e.jenis))];for(let e of t.
features)e.ha=e.rings.reduce((n,a,o)=>n+(o?-1:1)*Math.abs(Xn(a)),0)/1e4,e.rec||(e.rec={props:e.props||{},period:e.period||"",file:""}),e.rec.ha=(e.rec.
ha||0)+e.ha,(e.rec.parts=e.rec.parts||[]).push(e);t.recs=[...new Set(t.features.filter(e=>/jamrek/i.test(e.jenis)).map(e=>e.rec))];for(let e of t.recs){
e.info=aa(e);let n=[1e18,1e18,-1e18,-1e18];for(let o of e.parts)n=[Math.min(n[0],o.bb[0]),Math.min(n[1],o.bb[1]),Math.max(n[2],o.bb[2]),Math.max(n[3],
o.bb[3])];e.bb=n;let a=e.parts.reduce((o,s)=>s.ha>o.ha?s:o);e.lab=Qn(a)}return t}function Xn(t){let e=0;for(let n=0,a=t.length-1;n<t.length;a=n++)e+=(t[a][0]+
t[n][0])*(t[a][1]-t[n][1]);return e/2}function Qn(t){let[e,n,a,o]=t.bb,s=(e+a)/2,i=(n+o)/2,r=t.rings[0];if(Kt(r,s,i))return[s,i];let l=[r[0][0],r[0][1]],
u=0;for(let f=1;f<10;f++){let p=n+(o-n)*f/10,h=[];for(let c=0,x=r.length-1;c<r.length;x=c++){let[b,m]=r[c],[g,y]=r[x];m>p!=y>p&&h.push(b+(p-m)*(g-b)/(y-
m))}h.sort((c,x)=>c-x);for(let c=0;c+1<h.length;c+=2)h[c+1]-h[c]>u&&(u=h[c+1]-h[c],l=[(h[c]+h[c+1])/2,p])}return l}var ta={SENGON_LAU:"Sengon Laut",SENGON_BUT:"\
Sengon Buto",KAYU_PUTIH:"Kayu Putih",KAYU_AFRIK:"Kayu Afrika",BALIK_ANGI:"Balik Angin",JARAK_PAYU:"Jarak Payung",MACARANG:"Mahang (Macaranga)"},ea=/^(OBJECTID|FID|ID|SITE|BLOK|NAMA|LUAS|TAHUN|BULAN|JARAK_TANA|KEBERHASIL|KETERANGAN|LAYER|EASTING|NORTHING|SHAPE|SPOT|JALUR|HYDRO|PATH|JUMLAH|TOTAL|PERSEN|KODE|NO\b)/i,
yt=(t,e)=>{for(let n of e){let a=t[n];if(a!=null&&String(a).trim()!==""&&String(a).trim()!=="0")return a}return null},na=t=>ta[t.toUpperCase()]||t.replace(
/_/g," ").toLowerCase().replace(/\b\w/g,e=>e.toUpperCase());function aa(t){let e={};for(let[i,r]of Object.entries(t.props||{}))e[i.toUpperCase()]=typeof r==
"string"?r.trim():r;let n=yt(e,["TAHUN_TANA","TAHUN_TANAM","THN_TANAM","TAHUN"]);if(n&&(n=String(Math.round(+n)||n)),!n){let i=/(20\d\d)/.exec(String(
e.PATH||"")+" "+(t.file||""));(i&&!/^\d{4}_\d{4}/.test(t.file||"")||i&&e.PATH)&&(n=i[1])}let a=+yt(e,["LUAS_AREAL","LUAS_HA","LUAS","LUAS_ARE_1"])||null,
o=[];for(let[i,r]of Object.entries(e)){if(ea.test(i))continue;let l=typeof r=="number"?r:/^\s*\d+(\.0+)?\s*$/.test(String(r??""))?+r:NaN;l>0&&o.push([
na(i),Math.round(l)])}o.sort((i,r)=>r[1]-i[1]);let s=yt(e,["JENIS_TANA","JENIS_TANAM","JENIS"]);return{nama:yt(e,["NAMA_AREA","NAMA","NAMA_BLOK"])||"",
blok:yt(e,["BLOK"])||"",tahun:n||"",luasAttr:a,bulan:yt(e,["BULAN_TANA","BULAN_TANAM"])||"",jarak:yt(e,["JARAK_TANA","JARAK_TANAM"])||"",hasil:yt(e,["\
KEBERHASIL"])||"",sulam:yt(e,["TAHUN_STL"])?`${Math.round(+e.TAHUN_STL)}${e.BULAN_STL?" \xB7 "+e.BULAN_STL:""}`:"",sp:o,jenisTeks:s?String(s).split(/\s*,\s*/).
filter(Boolean):[]}}function oa(t){let e=t.info,n=e.sp.reduce((o,s)=>o+s[1],0),a=`<div class="ck">AREA JAMREK</div><h3>${tt(e.nama||"Tanpa nama")}</h3\
><div class="cs">${e.blok?"Blok "+tt(e.blok)+" \xB7 ":""}${tt(t.period||"")}</div><table>
    <tr><td>Tahun tanam</td><td><b>${tt(e.tahun||"\u2014")}</b>${e.bulan?`<br><span class="cs">${tt(e.bulan)}</span>`:""}</td></tr>
    <tr><td>Luas</td><td><b>${_(e.luasAttr||t.ha,2)} ha</b>${e.luasAttr?`<br><span class="cs">dari atribut \xB7 luas gambar ${_(t.ha,2)} ha</span>`:'<\
br><span class="cs">dihitung dari batas</span>'}</td></tr>
    ${e.jarak?`<tr><td>Jarak tanam</td><td>${tt(e.jarak)} m</td></tr>`:""}${e.hasil?`<tr><td>Keberhasilan</td><td>${tt(e.hasil)}</td></tr>`:""}${e.sulam?
`<tr><td>Sulam</td><td>${tt(e.sulam)}</td></tr>`:""}
    ${t.parts.length>1?`<tr><td>Bagian</td><td>${t.parts.length} poligon</td></tr>`:""}</table>`;return e.sp.length?a+=`<h4>Jenis & jumlah pohon</h4><\
table>${e.sp.map(([o,s])=>`<tr><td>${tt(o)}</td><td>${s.toLocaleString("id-ID")} batang</td></tr>`).join("")}<tr><td><b>Total</b></td><td><b>${n.toLocaleString(
"id-ID")} batang</b>${e.luasAttr||t.ha?` \xB7 ${_(n/(e.luasAttr||t.ha),0)}/ha`:""}</td></tr></table><div class="hint">Sumber: atribut boundary jamrek.\
</div>`:e.jenisTeks.length?a+=`<h4>Jenis tanaman</h4><div class="cs" style="margin-top:4px">${e.jenisTeks.map(tt).join(", ")}</div><div class="hint">J\
umlah per jenis belum ada di atribut; nanti dihitung dari SHP titik tanam.</div>`:a+='<div class="hint">Jenis & jumlah pohon belum ada; nanti dihitung\
 dari SHP titik tanam.</div>',a}function De(t,e){if(!R.batas||!R.batas.recs)return null;let n=null;for(let a of R.batas.features)!/jamrek/i.test(a.jenis)||
t<a.bb[0]||t>a.bb[2]||e<a.bb[1]||e>a.bb[3]||Kt(a.rings[0],t,e)&&!a.rings.slice(1).some(o=>Kt(o,t,e))&&(!n||a.ha<n.ha)&&(n=a);return n?n.rec:null}function Kt(t,e,n){
let a=!1;for(let o=0,s=t.length-1;o<t.length;s=o++){let[i,r]=t[o],[l,u]=t[s];r>n!=u>n&&e<(l-i)*(n-r)/(u-r)+i&&(a=!a)}return a}function Ne(t,e){if(!R.batas)
return null;let n=new Set;for(let a of R.batas.features)t<a.bb[0]||t>a.bb[2]||e<a.bb[1]||e>a.bb[3]||Kt(a.rings[0],t,e)&&!a.rings.slice(1).some(o=>Kt(o,
t,e))&&n.add(a.jenis);return n}var sa=t=>/jamrek/i.test(t)?"#ffdf5a":/buffer/i.test(t)?"rgba(95,200,255,.8)":/koridor/i.test(t)?"rgba(95,200,255,.45)":
/iup/i.test(t)?"#ff4b3e":"#ff9f43",ia=t=>/jamrek/i.test(t)?"area jamrek":/buffer/i.test(t)?"buffer 200 m":/koridor/i.test(t)?"koridor jalan":t,w={x:0,
z:0,y:0,vy:0,yaw:0,pitch:-.08,fly:!1,onGround:!1},ra=1.65,et={},gt=!1,Dt=!0,dt=!1,Ee=!1,lt=!1,mt=!1;addEventListener("keydown",t=>{if(gt){if(t.code===
"Tab"){t.preventDefault(),se();return}if(et[t.code]=!0,!(Dt&&!dt))switch(t.code){case"KeyE":Ce();break;case"KeyR":Z("Aksi sulam/pupuk aktif setelah ti\
tik tanam dimuat");break;case"KeyF":w.fly=!w.fly,w.vy=0,w.fly&&(w.y+=25),Z(w.fly?"\u{1F681} Mode drone \xB7 Space naik, C turun, Shift cepat":"\u{1F6B6} Mode\
 jalan kaki");break;case"KeyG":un(w.x,w.z);break;case"KeyM":jt();break;case"KeyH":Ee=!Ee,document.body.classList.toggle("nohud",Ee);break;case"KeyB":la();
break;case"KeyK":K.auto?(K.auto=!1,Pt(0,"manual")):K.level<2?Pt(K.level+1,"manual"):(K.auto=!0,Pt(1,"manual"));break;case"KeyV":Y&&(Y.setVisible(!Y.visible),
Y.update(at.position,w.fly,!0),Z(Y.visible?"\u{1F333} Pohon: tampil":"Pohon: sembunyi"));break;case"KeyQ":hn();break;case"BracketRight":case"BracketLe\
ft":Z("Prediksi per tahun aktif setelah titik tanam dimuat");break;case"Space":!w.fly&&w.onGround&&(w.vy=5.2,w.onGround=!1),t.preventDefault();break}}});
addEventListener("keyup",t=>{et[t.code]=!1});addEventListener("blur",()=>{for(let t in et)et[t]=!1});var St=it.domElement;function oe(){try{let t=St.requestPointerLock&&
St.requestPointerLock();t&&t.catch&&t.catch(()=>Le())}catch{Le()}}function Le(){dt||(dt=!0,Z("Klik-tahan & geser mouse untuk melihat sekeliling")),Pe(
!1)}document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===St?(dt=!1,Pe(!1)):!dt&&!lt&&!mt&&Pe(!0)});document.addEventListener(
"pointerlockerror",Le);var Be=!1;St.addEventListener("mousedown",t=>{if(gt){if(document.pointerLockElement===St){t.button===0&&Ce();return}dt&&(Be=!0)}});
addEventListener("mouseup",()=>Be=!1);St.addEventListener("contextmenu",t=>t.preventDefault());addEventListener("mousemove",t=>{let e=document.pointerLockElement===
St;if(!e&&!(dt&&Be))return;let n=e?.0022:.004;w.yaw-=t.movementX*n,w.pitch=J(w.pitch-t.movementY*n,-1.5,1.5)});function Pe(t){Dt=t,H("pause").classList.
toggle("show",t&&gt&&!lt&&!mt)}H("pause").onclick=()=>oe();var pt=[],Ot=!0;function un(t,e){let n=st(t,e),a=ne(t,e);if(pt.some(p=>Math.hypot(p.x-t,p.z-
e)<2.5)){Z("Sudah ada penanda di dekat sini");return}let o=new M.Group;o.position.set(t,n,e);let s=new M.Mesh(new M.CylinderGeometry(.03,.03,2,6),new M.MeshStandardMaterial(
{color:"#ddd"}));s.position.y=1,o.add(s);let i=new M.Mesh(new M.PlaneGeometry(.7,.45),new M.MeshStandardMaterial({color:a>ct?"#e0322b":"#f2c641",side:M.DoubleSide}));
i.position.set(.35,1.75,0),o.add(i),o.visible=Ot,nt.add(o);let[r,l]=Rt(t,e),u=Ne(r,l),f={x:t,z:e,y:n,slope:a,E:r,N:l,obj:o,zone:u&&u.size?[...u].join(
", "):"di luar batas",id:"P-"+String(pt.length+1).padStart(2,"0")};pt.push(f),Z(`\u{1F6A9} ${f.id}: lereng ${_(a)}\xB0 ${a>ct?"\u2014 melebihi batas "+
ct+"\xB0":"\u2014 masih \u2264 "+ct+"\xB0"}`,a>ct?"bad":"ok")}function la(){Ot=!Ot,pt.forEach(t=>t.obj.visible=Ot),Z(Ot?"Penanda: tampil":"Penanda: se\
mbunyi")}var At=null,Ut=null,It=new M.Vector3;function ca(){at.getWorldDirection(It);let t=at.position,e=null,n=1e9;for(let a of pt){let o=new M.Vector3(
a.x,a.y+1.4,a.z),s=o.clone().sub(t),i=s.length();if(i>8)continue;let r=It.angleTo(s);r>Math.atan2(.7,i)+.05||r+i*.05<n&&(n=r+i*.05,e={kind:"flag",ref:a,
p:o})}if(!e)for(let a=.5;a<30;a+=.25){let o=t.x+It.x*a,s=t.y+It.y*a,i=t.z+It.z*a;if(s<=st(o,i)+.05){e={kind:"ground",p:new M.Vector3(o,s,i)};break}}return e}
function da(t){return t?t.kind==="flag"?`<b>[E]</b> Periksa penanda <small>${t.ref.id}</small>`:"<b>[E]</b> Periksa titik tanah":""}function Ce(){let t=At;
if(!t)return;let e;if(t.kind==="flag"){let n=t.ref;e=`<div class="ck">PENANDA</div><h3>${n.id}</h3><div class="cs">${n.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${_(n.E,1)} \xB7 N ${_(n.N,1)}</td></tr><tr><td>Elevasi</td><td>${_(n.y,2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${n.slope>ct?"bad":"ok"}">${_(n.slope)}\xB0</span></td></tr></table>`}else{let n=t.p,[a,o]=Rt(n.x,n.z),
s=ne(n.x,n.z),i=Ne(a,o);e=`<div class="ck">TITIK TANAH</div><h3>${_(st(n.x,n.z),2)} m dpl</h3><div class="cs">${i&&i.size?[...i].join(", "):ae(a,o)?"d\
i luar batas":"di luar data DTM"}</div><table>
      <tr><td>Koordinat</td><td>E ${_(a,1)} \xB7 N ${_(o,1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${s>ct?"bad":s>15?"warn":"ok"}">${_(s)}\
\xB0</span> (${_(Math.tan(s*Math.PI/180)*100,0)}%)</td></tr>
      <tr><td>Jarak</td><td>${_(at.position.distanceTo(n),1)} m</td></tr></table>`;let r=De(a,o);if(r){let l=r.info;e+=`<table><tr><td>Area jamrek</td\
><td><b>${tt(l.nama||"\u2014")}</b></td></tr><tr><td>Tahun tanam</td><td>${tt(l.tahun||"\u2014")}</td></tr><tr><td>Luas</td><td>${_(l.luasAttr||r.ha,2)}\
 ha</td></tr></table><div class="hint">Detail jenis & jumlah pohon: buka peta (M) lalu klik area ini.</div>`}else e+='<div class="hint">Tekan G untuk \
menancapkan penanda di posisi berdiri.</div>'}Ut=t,H("card").innerHTML=e,H("card").classList.add("show")}function hn(){Ut=null,H("card").classList.remove(
"show")}function mn(){let t=q.base,e=t.nOk*t.cellArea/1e4,n=pt.filter(o=>o.slope>ct).length,a=`<h2>Laporan \xB7 ${R.site}</h2><div class="cs">${new Date().
toLocaleString("id-ID")} \xB7 3D Maker Prediction ${nn}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${R.dtm.name}</td></tr><tr><td>Ortho</td><td>${R.ortho?R.ortho.name:"\u2014"}</td></tr><tr><td>Batas</td><td\
>${R.batas?R.batas.name:"\u2014"}</td></tr>
  <tr><td>Sistem koordinat</td><td>${R.dtm.epsg?"EPSG:"+R.dtm.epsg:"tidak diketahui"}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${_(e,0)} ha</\
td></tr>
  <tr><td>Rentang elevasi</td><td>${_(t.zmin,1)} s.d. ${_(t.zmax,1)} m</td></tr></table>
  <h4>Penanda lapangan (${pt.length}, ${n} melebihi ${ct}\xB0)</h4>`;return a+=pt.length?`<table>${pt.map(o=>`<tr><td>${o.id}</td><td>E ${_(o.E,1)} \xB7 \
N ${_(o.N,1)} \xB7 ${_(o.y,1)} m \xB7 lereng ${_(o.slope)}\xB0 \xB7 ${o.zone}</td></tr>`).join("")}</table>`:'<div class="cs">Belum ada penanda. Tekan\
 G di lapangan.</div>',a}function fa(){let t=document.createElement("div");return t.innerHTML=mn().replace(/<\/tr>/g,`
`).replace(/<\/td><td>/g,": ").replace(/<\/h[24]>/g,`
`),t.textContent}function se(){mt=!mt,H("report").classList.toggle("show",mt),mt?(document.pointerLockElement&&document.exitPointerLock(),H("pause").classList.
remove("show"),H("reportBody").innerHTML=mn()):dt||oe()}H("reportClose").onclick=()=>se();H("reportCopy").onclick=()=>{navigator.clipboard&&navigator.
clipboard.writeText(fa()).then(()=>Z("Laporan disalin","ok")).catch(()=>Z("Gagal menyalin","bad"))};function Z(t,e=""){let n=document.createElement("d\
iv");n.className="toast "+e,n.innerHTML=t,H("toasts").appendChild(n),setTimeout(()=>n.classList.add("out"),3400),setTimeout(()=>n.remove(),3900)}var pn=H(
"minimap"),wt=pn.getContext("2d"),G=H("bigmap"),U=G.getContext("2d");function gn(t,e,n){if(R.roads){t.strokeStyle="rgba(235,215,170,.9)",t.lineWidth=Math.
max(1.2,n*.9);for(let a of R.roads){t.beginPath();for(let r=0;r<a.P.length;r+=8){let[l,u]=e(a.P[r],a.P[r+1]);r?t.lineTo(l,u):t.moveTo(l,u)}let o=a.P.length,
[s,i]=e(a.P[o-2],a.P[o-1]);t.lineTo(s,i),t.stroke()}}if(R.batas){for(let a of R.batas.features){t.strokeStyle=sa(a.jenis),t.lineWidth=/buffer|koridor/i.
test(a.jenis)?1:/iup/i.test(a.jenis)?n*1.6:n,t.setLineDash(/iup/i.test(a.jenis)?[8,5]:[]);for(let o of a.rings)t.beginPath(),o.forEach(([s,i],r)=>{let[
l,u]=e(s,i);r?t.lineTo(l,u):t.moveTo(l,u)}),t.stroke()}t.setLineDash([])}}function bn(t,e){for(let n of pt){let[a,o]=e(n.E,n.N);t.fillStyle=n.slope>ct?
"#e0322b":"#f2c641",t.fillRect(a-2,o-7,6,4),t.fillStyle="#fff",t.fillRect(a-2,o-7,1,9)}}function yn(t,e,n,a=1){t.save(),t.translate(e,n),t.rotate(-w.yaw),
t.fillStyle="#ff7a1a",t.strokeStyle="#fff",t.lineWidth=2,t.beginPath(),t.moveTo(0,-9*a),t.lineTo(6*a,7*a),t.lineTo(0,3*a),t.lineTo(-6*a,7*a),t.closePath(),
t.fill(),t.stroke(),t.restore()}function ua(){let t=pn.width,e=300,n=t/(2*e),a=R.dtm.bounds,o=q.base.canvas,[s,i]=Rt(w.x,w.z);wt.fillStyle=`rgb(${rt})`,
wt.fillRect(0,0,t,t);let r=o.width/(a.maxx-a.minx),l=o.height/(a.maxy-a.miny);wt.drawImage(o,(s-e-a.minx)*r,(a.maxy-i-e)*l,2*e*r,2*e*l,0,0,t,t);let u=(f,p)=>[
(f-s+e)*n,(i-p+e)*n];gn(wt,u,1.5),bn(wt,u),yn(wt,t/2,t/2),wt.fillStyle="#fff",wt.font="bold 12px Segoe UI",wt.fillText("U",t/2-4,13)}var A={e0:0,n0:0,
e1:1,n1:1,sel:null,img:null,imgView:null,tm:0,drag:null};function wn(){let t=R.dtm.bounds;Object.assign(A,{e0:t.minx,n0:t.miny,e1:t.maxx,n1:t.maxy}),ie()}
function ie(){let t=(A.e0+A.e1)/2,e=(A.n0+A.n1)/2,n=G.width/G.height,a=A.e1-A.e0,o=A.n1-A.n0;a/o>n?o=a/n:a=o*n,Object.assign(A,{e0:t-a/2,e1:t+a/2,n0:e-
o/2,n1:e+o/2})}function ut(t,e){return[(t-A.e0)/(A.e1-A.e0)*G.width,(A.n1-e)/(A.n1-A.n0)*G.height]}function re(t,e){return[A.e0+t/G.width*(A.e1-A.e0),
A.n1-e/G.height*(A.n1-A.n0)]}function ze(t,e=G.width/2,n=G.height/2){let a=R.dtm.bounds,[o,s]=re(e,n),i=Math.max(a.maxx-a.minx,(a.maxy-a.miny)*G.width/
G.height)*1.2,r=(A.e1-A.e0)*t;r=J(r,150,i);let l=r/(A.e1-A.e0);Object.assign(A,{e0:o-(o-A.e0)*l,e1:o+(A.e1-o)*l,n0:s-(s-A.n0)*l,n1:s+(A.n1-s)*l}),bt(),
Jt()}function Jt(){clearTimeout(A.tm),R.ortho&&(A.tm=setTimeout(async()=>{let t={e0:A.e0,n0:A.n0,e1:A.e1,n1:A.n1},e=R.dtm.bounds;if(t.e1-t.e0>(e.maxx-
e.minx)*.7){A.img=null;return}try{let n=await R.ortho.image(t.e0,t.n0,t.e1,t.n1,G.width,G.height);lt&&t.e0===A.e0&&t.n1===A.n1&&t.e1===A.e1&&(A.img=n,
A.imgView=t,bt())}catch{}},300))}function bt(){let t=R.dtm.bounds,e=q.base.canvas,n=G.width,a=G.height;U.fillStyle=`rgb(${rt})`,U.fillRect(0,0,n,a);let o=e.
width/(t.maxx-t.minx),s=e.height/(t.maxy-t.miny),[i,r]=ut(t.minx,t.maxy),[l,u]=ut(t.maxx,t.miny);if(U.imageSmoothingEnabled=!0,U.drawImage(e,0,0,e.width,
e.height,i,r,l-i,u-r),A.img){let y=A.imgView,[v,L]=ut(y.e0,y.n1),[S,k]=ut(y.e1,y.n0);U.drawImage(A.img,v,L,S-v,k-L)}let f=(t.maxx-t.minx)/(A.e1-A.e0);
if(gn(U,ut,f>3?2:1.5),A.sel){U.fillStyle="rgba(255,223,90,.28)",U.strokeStyle="#fff",U.lineWidth=2.5;for(let y of A.sel.parts){U.beginPath();for(let v of y.
rings)v.forEach(([L,S],k)=>{let[P,d]=ut(L,S);k?U.lineTo(P,d):U.moveTo(P,d)});U.fill("evenodd"),U.stroke()}}if(R.batas&&R.batas.recs&&f>2.2){U.font=`70\
0 ${f>6?13:11}px Segoe UI, sans-serif`,U.textAlign="center",U.textBaseline="middle";for(let y of R.batas.recs){let[v,L]=ut(y.lab[0],y.lab[1]);if(v<-40||
L<-20||v>n+40||L>a+20)continue;let[S]=ut(y.bb[0],0),[k]=ut(y.bb[2],0);if(k-S<26)continue;let P=y.info.tahun||"?",d=f>6&&y.info.nama?`${P} \xB7 ${y.info.
nama}`:P,E=U.measureText(d).width+10;U.fillStyle="rgba(20,24,18,.72)",U.fillRect(v-E/2,L-9,E,18),U.fillStyle="#ffdf5a",U.fillText(d,v,L)}U.textAlign="\
start",U.textBaseline="alphabetic"}bn(U,ut);let[p,h]=Rt(w.x,w.z),[c,x]=ut(p,h);yn(U,c,x,1.3);let b=(A.e1-A.e0)/n,m=[50,100,200,500,1e3,2e3,5e3].find(y=>y/
b>70)||5e3,g=m/b;U.fillStyle="rgba(20,24,18,.7)",U.fillRect(10,a-30,g+20,22),U.fillStyle="#fff",U.fillRect(20,a-14,g,3),U.font="600 11px Segoe UI, san\
s-serif",U.fillText(m>=1e3?m/1e3+" km":m+" m",20,a-18)}function Ie(t){A.sel=t;let e=H("mapInfo");if(!t){e.classList.remove("show"),bt();return}e.innerHTML=
oa(t)+'<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="selGo">Pindah ke sini</button><button class="btn sec" \
id="selZoom">Perbesar</button><button class="btn sec" id="selClose">Tutup</button></div>',e.classList.add("show"),H("selGo").onclick=()=>{let[n,a]=t.lab;
le(n,a),Z("\u{1F4CD} Pindah ke "+tt(t.info.nama||"area jamrek")),jt()},H("selZoom").onclick=()=>{Object.assign(A,{e0:t.bb[0]-60,n0:t.bb[1]-60,e1:t.bb[2]+
60,n1:t.bb[3]+60}),ie(),bt(),Jt()},H("selClose").onclick=()=>Ie(null),bt()}function jt(){if(lt=!lt,H("map").classList.toggle("show",lt),lt){document.pointerLockElement&&
document.exitPointerLock(),H("pause").classList.remove("show");let t=R.dtm.bounds,e=(t.maxx-t.minx)/(t.maxy-t.miny),n=innerWidth*.9,a=n/e;a>innerHeight*
.82&&(a=innerHeight*.82,n=a*e),n=Math.max(n,Math.min(innerWidth*.9,760)),a=Math.min(innerHeight*.82,Math.max(a,420));let o=G.width!==Math.round(n)||G.
height!==Math.round(a)||!A.init;G.width=Math.round(n),G.height=Math.round(a),o?(A.init=!0,wn(),A.img=null):ie(),bt(),Jt()}else clearTimeout(A.tm),dt||
oe()}var Vt=t=>{let e=G.getBoundingClientRect();return[(t.clientX-e.left)*G.width/e.width,(t.clientY-e.top)*G.height/e.height]};G.addEventListener("wh\
eel",t=>{t.preventDefault();let[e,n]=Vt(t);ze(Math.pow(1.0015,t.deltaY),e,n)},{passive:!1});G.addEventListener("pointerdown",t=>{if(t.button!==0)return;
let[e,n]=Vt(t);A.drag={u:e,v:n,e0:A.e0,n0:A.n0,e1:A.e1,n1:A.n1,moved:!1},G.setPointerCapture(t.pointerId)});G.addEventListener("pointermove",t=>{let[e,
n]=Vt(t);if(A.drag){let s=A.drag;if(Math.hypot(e-s.u,n-s.v)>4&&(s.moved=!0,G.style.cursor="grabbing"),s.moved){let i=(s.e1-s.e0)/G.width,r=(e-s.u)*i,l=(n-
s.v)*i;Object.assign(A,{e0:s.e0-r,e1:s.e1-r,n0:s.n0+l,n1:s.n1+l}),bt()}return}let[a,o]=re(e,n);G.style.cursor=De(a,o)?"pointer":"default"});G.addEventListener(
"pointerup",t=>{let e=A.drag;if(A.drag=null,G.style.cursor="default",!e)return;if(e.moved){Jt();return}let[n,a]=Vt(t),[o,s]=re(n,a);Ie(De(o,s))});G.addEventListener(
"dblclick",t=>{let[e,n]=Vt(t),[a,o]=re(e,n);if(!ae(a,o)){Z("Lokasi itu di luar data DTM","bad");return}le(a,o),Z("\u{1F4CD} Pindah lokasi"),bt()});H("\
mapZin").onclick=()=>ze(1/1.6);H("mapZout").onclick=()=>ze(1.6);H("mapFit").onclick=()=>{wn(),A.img=null,bt()};H("mapMe").onclick=()=>{let[t,e]=Rt(w.x,
w.z),n=900;Object.assign(A,{e0:t-n/2,e1:t+n/2,n0:e-n/2,n1:e+n/2}),ie(),bt(),Jt()};H("mapClose").onclick=()=>jt();addEventListener("keydown",t=>{if(lt&&
t.code==="KeyM"&&Dt&&jt(),t.code==="Escape"&&(lt||mt)){if(lt&&A.sel){Ie(null);return}lt&&jt(),mt&&se()}});function le(t,e){let[n,a]=kt(t,e);w.x=n,w.z=
a,w.vy=0,w.y=st(n,a)+(w.fly?40:0),Ft()}function ha(){let t=(Math.atan2(-Math.sin(w.yaw),Math.cos(w.yaw))*180/Math.PI+360)%360,e={0:"U",45:"TL",90:"T",
135:"TG",180:"S",225:"BD",270:"B",315:"BL"},n="",a=100;for(let o=0;o<360;o+=15){let s=(o-t+540)%360-180;if(Math.abs(s)>a)continue;let i=e[o];n+=`<span\
 style="left:${50+s/a*50}%" class="${i?"L":""}">${i||"\xB7"}</span>`}H("compass").innerHTML=n+`<b>${Math.round(t)}\xB0</b>`}var xn=[{name:"Rendah",pr:.75,
shadow:!1,lod:[170,600,1600],r0:10,l0:25,r1:280,l1:7e3,fog:2200},{name:"Sedang",pr:1,shadow:!0,map:1024,lod:[220,800,2200],r0:15,l0:40,r1:420,l1:16e3,
fog:3e3},{name:"Tinggi",pr:1.5,shadow:!0,map:2048,lod:[260,900,2800],r0:19,l0:60,r1:560,l1:26e3,fog:3800}],K={level:1,auto:!0,fogFar:3e3,lowT:0,highT:0};
try{let t=JSON.parse(localStorage.getItem("3dmp_q")||"null");t&&(K.level=J(t.level|0,0,2),K.auto=!!t.auto)}catch{}function Pt(t,e){K.level=J(t,0,2);let n=xn[K.
level];it.setPixelRatio(Math.min(devicePixelRatio,n.pr)),it.setSize(innerWidth,innerHeight),Q.castShadow!==n.shadow&&(Q.castShadow=n.shadow),n.shadow&&
Q.shadow.mapSize.x!==n.map&&(Q.shadow.mapSize.set(n.map,n.map),Q.shadow.map&&(Q.shadow.map.dispose(),Q.shadow.map=null)),Lt.forEach((a,o)=>a.dist=n.lod[o]),
Y&&(Object.assign(Y,{R0:n.r0,lim0:n.l0,R1:n.r1,lim1:n.l1}),Y.update(at.position,w.fly,!0)),K.fogFar=n.fog,K.lowT=K.highT=0;try{localStorage.setItem("3\
dmp_q",JSON.stringify({level:K.level,auto:K.auto}))}catch{}e&&Z(`Grafis: ${n.name}${K.auto?" (otomatis)":""}${e==="auto"?" \xB7 disesuaikan dengan kecepa\
tan laptop":""}`)}function ma(t){!K.auto||!gt||Dt&&!dt||(t<24&&K.level>0?++K.lowT>=3&&Pt(K.level-1,"auto"):K.lowT=0,t>55&&K.level<2?++K.highT>=15&&Pt(
K.level+1,"auto"):K.highT=0)}var Xe=performance.now(),ve=0,ke=0,Te=performance.now(),Ae=0,ee=0;function Gt(t){let e=et.ShiftLeft||et.ShiftRight;et.ArrowLeft&&
(w.yaw+=1.8*t),et.ArrowRight&&(w.yaw-=1.8*t),et.ArrowUp&&(w.pitch=J(w.pitch+1.2*t,-1.5,1.5)),et.ArrowDown&&(w.pitch=J(w.pitch-1.2*t,-1.5,1.5));let n=0,
a=0;et.KeyW&&(a+=1),et.KeyS&&(a-=1),et.KeyA&&(n-=1),et.KeyD&&(n+=1);let o=Math.hypot(n,a)||1;n/=o,a/=o;let s=Math.sin(w.yaw),i=Math.cos(w.yaw),r=w.fly?
e?120:30:e?9:4.3,l=R.dtm.bounds,[u,f]=kt(l.minx+2,l.miny+2),[p,h]=kt(l.maxx-2,l.maxy-2);if(w.x=J(w.x+(-s*a+i*n)*r*t,u,p),w.z=J(w.z+(-i*a-s*n)*r*t,h,f),
!w.fly&&Y){let[m,g]=Y.collide(w.x,w.z);w.x=m,w.z=g}let c=st(w.x,w.z);w.fly?(et.Space&&(w.y+=r*.7*t),(et.KeyC||et.ControlLeft)&&(w.y-=r*.7*t),w.y=J(w.y,
c+.5,c+1500),w.onGround=!1):(w.vy-=18*t,w.y+=w.vy*t,w.y<=c?(c-w.y<.6?w.y=c:w.y+=(c-w.y)*Math.min(1,t*12),w.vy=0,w.onGround=!0):w.onGround=w.y-c<.05);let x=(n||
a)&&w.onGround&&!w.fly;Gt.bob=(Gt.bob||0)+(x?t*(e?13:9):0);let b=x?Math.sin(Gt.bob)*(e?.06:.035):0;Mn(b)}function Mn(t=0){at.position.set(w.x,w.y+(w.fly?
0:ra)+t,w.z),at.rotation.set(w.pitch,w.yaw,0),nt.userData.sky.position.copy(at.position);let e=w.fly?w.y-st(w.x,w.z):0,n=J(70+e*1.2,70,260),a=st(w.x,w.
z),o=n*2/2048,s=Math.round(w.x/o)*o,i=Math.round(w.z/o)*o;Q.target.position.set(s,a,i),Q.position.copy(Q.target.position).addScaledVector(Gn,450),Math.
abs(Q.shadow.camera.right-n)>5&&(Object.assign(Q.shadow.camera,{left:-n,right:n,top:n,bottom:-n}),Q.shadow.camera.updateProjectionMatrix()),nt.fog.far=
K.fogFar+e*6,nt.fog.near=Math.min(700,K.fogFar*.25)+e*2}function pa(){At=ca(),H("prompt").innerHTML=da(At),H("prompt").classList.toggle("show",!!At&&At.
kind==="flag"),H("cross").classList.toggle("hot",!!At&&At.kind==="flag"),Ut&&Ut.p&&at.position.distanceTo(Ut.p)>40&&hn();let[t,e]=Rt(w.x,w.z),n=st(w.x,
w.z),a=ne(w.x,w.z);H("coord").textContent=`E ${_(t,1)} \xB7 N ${_(e,1)}`,H("elev").textContent=`${_(n,2)} m`+(w.fly?` \xB7 tinggi terbang ${_(w.y-n,0)}\
 m`:""),H("slope").textContent=`${_(a)}\xB0  (${_(Math.tan(a*Math.PI/180)*100,0)}%)`,H("slopebox").classList.toggle("bad",a>ct),H("slopebox").classList.
toggle("warn",a>15&&a<=ct),H("mode").textContent=w.fly?"\u{1F681} Drone":"\u{1F6B6} Jalan";let o=Ne(t,e),s=R.batas&&R.batas.kinds.some(l=>/iup/i.test(
l)),i=o?[...o].filter(l=>!/iup/i.test(l)):[];H("where").textContent=(i.length?"Dalam "+[...new Set(i.map(ia))].sort().join(" \xB7 "):ae(t,e)?"Di luar \
batas":"Di luar data DTM")+(s&&!(o&&[...o].some(l=>/iup/i.test(l)))?" \xB7 \u26A0 luar IUP":""),ha();let r=Y&&Y.stats?` \xB7 pohon 3D ${Y.stats.near},\
 jauh ${_(Y.stats.imp,0)}`:"";H("load").textContent=(q.queue||_t?`Memuat petak medan\u2026 (${q.queue} antre)`:`Petak termuat: ${q.active.filter(l=>l.
mesh).length} dari ${q.active.length}`)+r}function En(){let t=performance.now(),e=Math.min((t-Xe)/1e3,.05);Xe=t,R&&q.base&&(gt&&(!Dt||dt)&&!lt&&!mt?Gt(
e):gt||(w.yaw+=e*.05,Mn()),ve+=e,ve>.25&&(ve=0,Ft(),Y&&Y.update(at.position,w.fly)),Y&&Y.tick(t/1e3),gt&&(pa(),ke+=e,ke>.08&&(ke=0,ua()))),Ae++;let n=performance.
now();n-Te>1e3&&(ee=Math.round(Ae*1e3/(n-Te)),Ae=0,Te=n,ma(ee),H("tag").textContent=`3D Maker Prediction \xB7 ${nn} \xB7 ${ee} FPS \xB7 grafis ${xn[K.
level].name}${K.auto?" (otomatis)":""} \xB7 K ganti`),it.render(nt,at),requestAnimationFrame(En)}addEventListener("resize",()=>{it.setSize(innerWidth,
innerHeight),at.aspect=innerWidth/innerHeight,at.updateProjectionMatrix()});var xt={dtm:null,ortho:null,batas:null};function _e(t,e){xt[t]=e;let n={dtm:"\
fDtm",ortho:"fOrtho",batas:"fBatas"}[t];H(n).classList.toggle("ok",!!e),H(n).querySelector(".nm").textContent=e?`${e.name} \xB7 ${_(e.size/1048576,1)}\
 MB`:"",H("startBtn").disabled=!xt.dtm}document.querySelectorAll(".fi input").forEach(t=>t.addEventListener("change",()=>{t.files[0]&&_e(t.dataset.k,t.
files[0])}));async function ga(t){if(/\.(geo)?json$/i.test(t.name))return"batas";if(!/\.tiff?$/i.test(t.name))return null;try{return(await Se(t)).spp>=
3?"ortho":"dtm"}catch{return null}}addEventListener("dragover",t=>{t.preventDefault(),document.body.classList.add("dragover")});addEventListener("drag\
leave",()=>document.body.classList.remove("dragover"));addEventListener("drop",async t=>{if(t.preventDefault(),document.body.classList.remove("dragove\
r"),!gt)for(let e of t.dataTransfer.files){let n=await ga(e);n?_e(n,e):Z(`${e.name}: format tidak dikenali`,"bad")}});function vt(t){H("busy").classList.
add("show"),H("busyMsg").textContent=t}function Qe(){H("busy").classList.remove("show")}var tn=t=>t.type==="Polygon"?[t.coordinates]:t.type==="MultiPo\
lygon"?t.coordinates:[],ba=t=>t.type==="LineString"?[t.coordinates]:t.type==="MultiLineString"?t.coordinates:[],Et=null;async function Wt(t,e){try{vt(
"Membaca data\u2026");let n,a=null,o=null,s,i="File lokal",r=[],l=[];if(t==="demo"){let g=On();n=g.dtm,a=g.ortho,o=Me(g.batas),s="Data contoh (dummy)",
i="Data contoh"}else if(t==="local"){let g=await Se(xt.dtm);if(g.spp!==1)throw new Error("File DTM harus berisi 1 band elevasi.");if(n=qe(g),xt.ortho){
let y=await Se(xt.ortho);if(y.spp<3)throw new Error("File ortho harus berisi band RGB.");a=Ye(y),y.epsg&&g.epsg&&y.epsg!==g.epsg&&Z("Peringatan: siste\
m koordinat ortho berbeda dengan DTM","bad")}xt.batas&&(o=Me(Ze(JSON.parse(await xt.batas.text()),xt.batas.name))),s=(xt.dtm.name.split(/[_\s.]/)[0]||
"Area").toUpperCase()}else{vt(`Membaca daftar file ${e.name} di Drive\u2026`);let g=await Je(e),y=g["00_dasar"]||[],v=y.filter(T=>/\.tiff?$/i.test(T.name)),
L=v.find(T=>/dtm|dem/i.test(T.name)),S=v.find(T=>/ortho/i.test(T.name));if(!L)throw new Error(`Folder ${e.name}/00_dasar di Drive belum berisi file DT\
M.`);vt("Membuka DTM dari Drive\u2026"),n=qe(await Re(await xe(L),L.name,+L.size)),S&&(vt("Membuka foto udara dari Drive\u2026"),a=Ye(await Re(await xe(
S),S.name,+S.size))),vt("Membaca batas, jamrek, jalan, IUP\u2026");let k=[],P=Qt(g["02_jamrek"]||[]),d=y.find(T=>/\.(geo)?json$/i.test(T.name));if(d){
let T=Ze(JSON.parse(new TextDecoder().decode(await ye(d))),d.name);k.push(...T.features.filter(j=>!(P.length&&/jamrek/i.test(j.jenis))))}for(let T of P){
let j=await te(T),B=Ve(T.base);l.push(B);for(let O of j.feats){let V={props:O.properties,period:B.label,file:T.base};for(let D of tn(O.geometry))k.push(
{jenis:"jamrek",period:B.label,rings:D,rec:V})}}for(let T of Qt(g["06_pendukung"]||[]).filter(j=>/jalan|road/i.test(j.base))){let j=await te(T);for(let B of j.
feats)for(let O of ba(B.geometry))O.length>1&&r.push({coords:O,width:+(B.properties.LEBAR_M||B.properties.lebar_m)||7})}let E=Et.kids.find(T=>/^00_umum$/i.
test(T.name));if(E)for(let T of Qt(await Ct(E.id)).filter(j=>/iup|tambang/i.test(j.base))){let j=await te(T);for(let B of j.feats)for(let O of tn(B.geometry))
k.push({jenis:"IUP",rings:O})}o=k.length?Me({name:`Drive \xB7 ${$t}/${e.name}`,features:k}):null,s=e.name.toUpperCase(),i="Google Drive";try{localStorage.
setItem("3dmp_site",e.name)}catch{}}let u=n.bounds;R={dtm:n,ortho:a,batas:o,site:s,source:i,periods:l,cx:Math.round((u.minx+u.maxx)/2),cy:Math.round((u.
miny+u.maxy)/2)},r.length&&dn(r),await Kn(vt);let f=R.cx,p=R.cy,h=o?o.features.filter(g=>/jamrek/i.test(g.jenis)):[];if(h.length){let g=h.reduce((y,v)=>(v.
bb[2]-v.bb[0])*(v.bb[3]-v.bb[1])>(y.bb[2]-y.bb[0])*(y.bb[3]-y.bb[1])?v:y);f=(g.bb[0]+g.bb[2])/2,p=(g.bb[1]+g.bb[3])/2}if(!ae(f,p)){let g=q.base,y=1e18,
v=f,L=p;for(let S=0;S<g.ny;S++)for(let k=0;k<g.nx;k++)if(g.ok[S*g.nx+k]){let P=u.minx+k*g.sx,d=u.maxy-S*g.sy,E=(P-f)**2+(d-p)**2;E<y&&(y=E,v=P,L=d)}f=
v,p=L}vt("Menyiapkan pohon\u2026"),Y||(Y=new Yt(nt,it,st),await Y.build()),Pt(K.level),R.trees=Y.plantInPolygons(h.length?h:o?o.features.filter(g=>!/buffer|koridor|iup/i.
test(g.jenis)):[],kt,4,"ilustrasi",R.roads),le(f,p),w.fly=!0,w.y=st(w.x,w.z)+60,w.pitch=-.35;let c=q.base;H("siteName").textContent=R.site;let x=(g,y)=>`\
<div class="r"><span>${g}</span><span>${y}</span></div>`,b=[...new Map(l.map(g=>[g.key,g])).values()].sort((g,y)=>g.sort-y.sort).map(g=>g.label);H("in\
fo").innerHTML=x("Sumber",i+(X.user&&i==="Google Drive"?` \xB7 ${tt(X.user.emailAddress)}`:""))+x("DTM",`${_(n.res,1)} m \xB7 ${n.epsg?"EPSG:"+n.epsg:
"CRS ?"}`)+x("Ortho",a?`${_(a.res,2)} m`:"tidak ada")+x("Luas berdata",`\xB1${_(c.nOk*c.cellArea/1e4,0)} ha`)+x("Elevasi",`${_(c.zmin,0)} s.d. ${_(c.zmax,
0)} m`)+x("Jamrek",h.length?`${h.length} polygon${b.length?" \xB7 "+tt(b.join(", ")):""}`:"\u2014")+x("Jalan",R.roads?`${R.roads.length} ruas`:"\u2014")+
x("Batas IUP",o&&o.kinds.some(g=>/iup/i.test(g))?"ada":"\u2014")+x("Pohon",R.trees?`${_(R.trees,0)} \xB7 <span class="warn">ilustrasi</span>`:"belum a\
da (perlu batas/titik tanam)"),H("year").innerHTML=[0,1,2,3,4,5].map(g=>`<span class="${g===0?"on":""}">Th-${g}</span>`).join(""),n.epsg&&n.epsg!==32650&&
Z(`Sistem koordinat EPSG:${n.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`),vt("Membangun medan 3D\u2026"),Ft();let m=performance.now();
for(;performance.now()-m<2e4;){await new Promise(y=>setTimeout(y,150)),Ft();let g=q.active.filter(y=>y.want===0);if(g.length&&g.every(y=>y.lod===0))break}
Qe(),gt=!0,document.body.classList.remove("pre"),H("start").classList.remove("show"),oe(),Z(`Selamat datang di ${tt(R.site)}. Mulai dari udara (mode d\
rone) \xB7 tekan F untuk turun berjalan`),R.trees&&setTimeout(()=>Z("\u{1F333} Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam"),
1500)}catch(n){console.error(n),Qe(),Z("Gagal membuka data: "+tt(n.message),"bad")}}var tt=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",
">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),vn=/(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname)||location.hostname==="localhost";vn?Ge():
H("gMsg").textContent="Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.";async function en(){
try{H("gBtn").disabled=!0,H("gMsg").textContent="Menunggu login Google\u2026",await Xt("");let t=await Ke();H("gUser").textContent=t.emailAddress,H("g\
Msg").textContent=`Mencari folder "${$t}" di Drive\u2026`,Et=await we(),H("gMsg").textContent="Pilih site:";let e=null;try{e=localStorage.getItem("3dm\
p_site")}catch{}H("sites").innerHTML=Et.sites.map((n,a)=>`<button class="btn site${n.name===e?" last":""}" data-i="${a}">${tt(n.name)}</button>`).join(
""),H("sites").querySelectorAll("button").forEach(n=>n.onclick=()=>Wt("drive",Et.sites[+n.dataset.i])),H("gBtn").textContent="Ganti akun",H("gBtn").disabled=
!1}catch(t){H("gBtn").disabled=!1,H("gMsg").textContent="Gagal: "+t.message}}H("gBtn").onclick=()=>{if(!vn){Z("Buka https://3d-maker-prediction.vercel\
.app untuk login Google","bad");return}Et?(Et=null,H("sites").innerHTML="",Xt("select_account").then(en).catch(t=>H("gMsg").textContent="Gagal: "+t.message)):
en()};X.onExpired=()=>{H("relogin").classList.add("show")};H("reloginBtn").onclick=async()=>{try{await Xt(""),H("relogin").classList.remove("show"),q.
active.forEach(t=>{t.failAt=0}),Z("Login diperbarui","ok")}catch(t){Z("Gagal login: "+tt(t.message),"bad")}};H("startBtn").onclick=()=>Wt("local");H("\
demoBtn").onclick=()=>Wt("demo");at.position.set(0,200,400);at.lookAt(0,0,0);En();window.__app={driveTest:async()=>(X.token="test",X.exp=Date.now()+3e6,
X.headers.Authorization="Bearer test",Et=await we(),Et.sites.map(t=>t.name)),openDrive:t=>Wt("drive",Et.sites[t]),prepRoads:dn,get forest(){return Y},
keys:et,get state(){return{started:gt,paused:Dt,dragLook:dt,mapOpen:lt,reportOpen:mt}},player:w,W:q,get D(){return R},step:Gt,updateTiles:Ft,hAt:st,slopeAt:ne,
teleport:le,placeFlag:un,toggleMap:jt,toggleReport:se,interact:Ce,get fps(){return ee},openData:Wt,setPicked:_e,scene:nt,camera:at,renderer:it};
