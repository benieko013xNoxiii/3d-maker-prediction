import*as M from"three";import{fromBlob as Wn}from"geotiff";import*as D from"three";import{Tree as $n,TreePreset as Ln}from"@dgreenheck/ez-tree";var Pt=[{key:"payung",label:"Tajuk payung",base:"Ash Medium",w:.3,
mod:t=>{t.leaves.type="ash",t.branch.angle[1]=68,t.branch.angle[2]=70,t.branch.start[1]=.38,t.leaves.count=8,t.leaves.size*=1.35}},{key:"bulat",label:"\
Tajuk bulat",base:"Oak Medium",w:.25,mod:t=>{t.leaves.count=8,t.leaves.size*=1.3,t.leaves.tint=14215376}},{key:"lonjong",label:"Tajuk lonjong",base:"A\
spen Medium",w:.18,mod:t=>{t.leaves.type="ash",t.bark.type="oak",t.bark.tint=12101776,t.leaves.count=12,t.leaves.size*=1.5,t.leaves.tint=16777215}},{key:"\
kerucut",label:"Tajuk kerucut",base:"Pine Medium",w:.09,mod:t=>{t.leaves.count=12,t.branch.children[0]=38,t.leaves.size*=1.3}},{key:"semak",label:"Sem\
ak / bibit",base:"Bush 1",w:.18,mod:t=>{t.leaves.count=6,t.leaves.size*=1.25}}];function Pn(t){t.leaves.size*=Math.sqrt(t.leaves.count/Math.max(4,Math.
round(t.leaves.count*.55))),t.leaves.count=Math.max(4,Math.round(t.leaves.count*.55));let e=t.branch.levels;e>=3&&t.branch.children[String(e-1)]>3&&(t.
branch.children[String(e-1)]=3);for(let n in t.branch.sections)t.branch.sections[n]=Math.max(2,Math.round(t.branch.sections[n]*.45));for(let n in t.branch.
segments)t.branch.segments[n]=Math.max(3,Math.round(t.branch.segments[n]*.6))}function _t(t){let e=Math.imul(t^2654435769,2246822507);return e^=e>>>13,
e=Math.imul(e,3266489909),e^=e>>>16,(e>>>0)/4294967296}var Qt=class{constructor(e,n,a){this.scene=e,this.renderer=n,this.hAt=a,this.models=[],this.ready=
!1,this.visible=!0,this.n=0,this.data=null,this.label="",this.near=[],this.imp=null,this.R0=19,this.R1=560,this.CAP0=60,this.CAP1=26e3,this.lim0=60,this.
lim1=26e3,this.last=new D.Vector3(1e9,0,0)}async build(){for(let e of Pt){let n=JSON.parse(JSON.stringify(Ln[e.base]));e.mod(n),Pn(n);let a=new $n;a.loadFromJson(
n);let o=new D.Box3().setFromObject(a),s=o.max.y-o.min.y,i=Math.max(o.max.x-o.min.x,o.max.z-o.min.z),r=(o.max.x+o.min.x)/2,l=(o.max.z+o.min.z)/2;for(let x of[
a.branchesMesh,a.leavesMesh])x.geometry.translate(-r,-o.min.y,-l),x.geometry.scale(1/s,1/s,1/s),x.geometry.computeBoundingSphere();let u=a.branchesMesh.
material,f=a.leavesMesh.material,p=new D.MeshLambertMaterial({map:u.map,color:u.color}),m=new D.MeshLambertMaterial({map:f.map,color:f.color,alphaTest:.5,
side:D.DoubleSide}),c=(a.branchesMesh.geometry.index.count+a.leavesMesh.geometry.index.count)/3;this.models.push({arch:e,tree:a,aspect:i/s,tris:c,bGeo:a.
branchesMesh.geometry,bMat:p,lGeo:a.leavesMesh.geometry,lMat:m})}await this.waitTextures(),this.makeImpostors();for(let e of this.models){let n=new D.InstancedMesh(
e.bGeo,e.bMat,this.CAP0),a=new D.InstancedMesh(e.lGeo,e.lMat,this.CAP0);for(let o of[n,a])o.count=0,o.castShadow=!0,o.receiveShadow=!0,o.frustumCulled=
!1,this.scene.add(o);this.near.push({b:n,l:a})}this.ready=!0}async waitTextures(){let e=[];for(let a of this.models)for(let o of[a.bMat,a.lMat])for(let s of[
"map","normalMap","aoMap"])o[s]&&e.push(o[s]);let n=performance.now();for(;performance.now()-n<8e3&&!e.every(a=>a.image&&(a.image.complete===void 0||a.
image.complete)&&(a.image.width||a.image.naturalWidth));)await new Promise(a=>setTimeout(a,50))}makeImpostors(){let e=this.models.length,n=256,a=new D.WebGLRenderTarget(
n*e,n,{samples:4});a.texture.generateMipmaps=!0,a.texture.minFilter=D.LinearMipmapLinearFilter;let o=new D.Scene;o.add(new D.HemisphereLight("#f2f7ff",
"#6a7552",2.6));let s=new D.DirectionalLight("#fff4e0",2.4);s.position.set(.4,1,1.2),o.add(s);let i=this.renderer,r=i.getClearColor(new D.Color),l=i.getClearAlpha(),
u=i.toneMapping;i.setRenderTarget(a),i.setClearColor(0,0),i.clear(),this.models.forEach((h,b)=>{let w=new D.Group;w.add(new D.Mesh(h.bGeo,h.bMat),new D.Mesh(
h.lGeo,h.lMat)),o.add(w);let E=Math.max(.5,h.aspect/2)*1.04,L=new D.OrthographicCamera(-E,E,1.02,-.02,-10,10);L.position.set(0,0,3),L.lookAt(0,0,0),h.
impW=E*2,h.impH=1.04,i.setViewport(b*n,0,n,n),i.setScissor(b*n,0,n,n),i.setScissorTest(!0),i.render(o,L),o.remove(w)}),i.setScissorTest(!1),i.setRenderTarget(
null),i.setClearColor(r,l),i.toneMapping=u,i.setViewport(0,0,i.domElement.width/i.getPixelRatio(),i.domElement.height/i.getPixelRatio());let f=new D.PlaneGeometry(
1,1);f.translate(0,.5,0);let p=f.clone();p.rotateY(Math.PI/2);let m=jn([f,p]),c=new D.InstancedBufferAttribute(new Float32Array(this.CAP1),1);m.setAttribute(
"aArch",c);let x=new D.MeshLambertMaterial({map:a.texture,alphaTest:.42,side:D.DoubleSide,color:new D.Color(1.55,1.6,1.5)});x.onBeforeCompile=h=>{h.vertexShader=
`attribute float aArch;
`+h.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
 vMapUv.x = (vMapUv.x + aArch) / ${e}.0;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);")};let g=new D.InstancedMesh(
m,x,this.CAP1);g.count=0,g.frustumCulled=!1,g.castShadow=!0,g.receiveShadow=!1,g.customDepthMaterial=new D.MeshDepthMaterial({depthPacking:D.RGBADepthPacking,
map:a.texture,alphaTest:.42}),g.customDepthMaterial.onBeforeCompile=x.onBeforeCompile,this.scene.add(g),this.imp=g,this.impArch=c,this.atlas=a}plantInPolygons(e,n,a=4,o="\
ilustrasi",s=null){if(!e.length)return this.n=0,0;let i=1e18,r=1e18,l=-1e18,u=-1e18;for(let j of e)for(let C of j.rings)for(let[B,I]of C)B<i&&(i=B),I<
r&&(r=I),B>l&&(l=B),I>u&&(u=I);let f=Math.ceil((l-i)/a),p=Math.ceil((u-r)/a),m=document.createElement("canvas");m.width=f,m.height=p;let c=m.getContext(
"2d");c.fillStyle="#fff";for(let j of e){c.beginPath();for(let C of j.rings)C.forEach(([B,I],lt)=>{let W=(B-i)/a,At=(u-I)/a;lt?c.lineTo(W,At):c.moveTo(
W,At)});c.fill("evenodd")}if(s){c.globalCompositeOperation="destination-out",c.lineCap="round",c.lineJoin="round";for(let j of s){c.lineWidth=(j.w+4)/
a,c.beginPath();for(let C=0;C<j.P.length;C+=2){let B=(j.P[C]-i)/a,I=(u-j.P[C+1])/a;C?c.lineTo(B,I):c.moveTo(B,I)}c.stroke()}c.globalCompositeOperation=
"source-over"}let x=c.getImageData(0,0,f,p).data,g=0;for(let j=3;j<x.length;j+=4)x[j]>127&&g++;let h=new Float32Array(g*6),b=Pt.reduce((j,C)=>j+C.w,0),
w=0,E=0;for(let j=0;j<p;j++)for(let C=0;C<f;C++,E++){if(x[E*4+3]<=127)continue;let B=_t(E*7+1),I=_t(E*7+2),lt=_t(E*7+3),W=_t(E*7+4),At=_t(E*7+5),zt=i+
(C+.5+(B-.5)*.35)*a,z=u-(j+.5+(I-.5)*.35)*a,[Y,Q]=n(zt,z),et=0,dt=lt*b;for(;et<Pt.length-1&&dt>Pt[et].w;)dt-=Pt[et].w,et++;let xt=Pt[et].key==="semak"?
.8+W*2.2:2+Math.pow(W,1.6)*11;h[w++]=Y,h[w++]=Q,h[w++]=xt,h[w++]=et,h[w++]=At*Math.PI*2,h[w++]=B}this.data=h,this.n=g,this.label=o,this.spacing=a;let L=64,
H=1e18,T=1e18,P=-1e18,d=-1e18;for(let j=0;j<g;j++){let C=h[j*6],B=h[j*6+1];C<H&&(H=C),B<T&&(T=B),C>P&&(P=C),B>d&&(d=B)}let v=Math.floor((P-H)/L)+1,k=Math.
floor((d-T)/L)+1,$=new Uint32Array(v*k+1),N=new Uint32Array(g);for(let j=0;j<g;j++){let C=Math.floor((h[j*6+1]-T)/L)*v+Math.floor((h[j*6]-H)/L);N[j]=C,
$[C+1]++}for(let j=0;j<v*k;j++)$[j+1]+=$[j];let O=new Uint32Array(g),V=$.slice(0,v*k);for(let j=0;j<g;j++)O[V[N[j]]++]=j;return this.bins={B:L,bx0:H,bz0:T,
nbx:v,nbz:k,start:$,idx:O},this.last.set(1e9,0,0),g}setVisible(e){if(this.visible=e,!!this.ready){this.imp.visible=e;for(let n of this.near)n.b.visible=
e,n.l.visible=e}}update(e,n,a=!1){if(!this.ready||!this.n||!this.visible||!a&&e.distanceToSquared(this.last)<4)return;this.last.copy(e);let o=this.data,
s=this.bins,i=this.hAt,r=Math.max(0,e.y-i(e.x,e.z)),l=n?Math.max(0,this.R0-r*.6):this.R0,u=this.R1+r*1.5,f=new D.Matrix4,p=new D.Quaternion,m=new D.Vector3,
c=new D.Vector3,x=new D.Vector3(0,1,0),g=this.near.map(()=>0),h=0,b=Math.max(0,Math.floor((e.x-u-s.bx0)/s.B)),w=Math.min(s.nbx-1,Math.floor((e.x+u-s.bx0)/
s.B)),E=Math.max(0,Math.floor((e.z-u-s.bz0)/s.B)),L=Math.min(s.nbz-1,Math.floor((e.z+u-s.bz0)/s.B)),H=u*.45;for(let T=E;T<=L;T++)for(let P=b;P<=w;P++){
let d=T*s.nbx+P;for(let v=s.start[d];v<s.start[d+1];v++){let k=s.idx[v],$=k*6,N=o[$],O=o[$+1],V=N-e.x,j=O-e.z,C=Math.sqrt(V*V+j*j);if(C>u||C>H&&o[$+5]<
(C-H)/(u-H)*.7)continue;let B=o[$+2],I=o[$+3]|0,lt=i(N,O)-.05;if(p.setFromAxisAngle(x,o[$+4]),m.set(N,lt,O),C<l&&g[I]<this.lim0){c.set(B,B,B),f.compose(
m,p,c);let W=this.near[I];W.b.setMatrixAt(g[I],f),W.l.setMatrixAt(g[I],f),g[I]++}else if(h<this.lim1){let W=this.models[I];c.set(B*W.impW,B*W.impH,B*W.
impW),f.compose(m,p,c),this.imp.setMatrixAt(h,f),this.impArch.array[h]=I,h++}}}this.near.forEach((T,P)=>{T.b.count=T.l.count=g[P],T.b.instanceMatrix.needsUpdate=
T.l.instanceMatrix.needsUpdate=!0}),this.imp.count=h,this.imp.instanceMatrix.needsUpdate=!0,this.impArch.needsUpdate=!0,this.stats={near:g.reduce((T,P)=>T+
P,0),imp:h}}tick(){}collide(e,n){if(!this.n||!this.visible)return[e,n];let a=this.bins,o=this.data,s=Math.floor((e-a.bx0)/a.B),i=Math.floor((n-a.bz0)/
a.B);for(let r=i-1;r<=i+1;r++)for(let l=s-1;l<=s+1;l++){if(l<0||r<0||l>=a.nbx||r>=a.nbz)continue;let u=r*a.nbx+l;for(let f=a.start[u];f<a.start[u+1];f++){
let p=a.idx[f]*6;if(o[p+2]<2.5)continue;let m=.25+o[p+2]*.02,c=e-o[p],x=n-o[p+1],g=Math.hypot(c,x);g<m&&g>1e-4&&(e=o[p]+c/g*m,n=o[p+1]+x/g*m)}}return[
e,n]}};function jn(t){let e=[],n=[],a=[],o=[],s=0;for(let r of t){let l=r.attributes.position,u=r.attributes.normal,f=r.attributes.uv;for(let p=0;p<l.
count;p++)e.push(l.getX(p),l.getY(p),l.getZ(p)),n.push(u.getX(p),u.getY(p),u.getZ(p)),a.push(f.getX(p),f.getY(p));for(let p=0;p<r.index.count;p++)o.push(
r.index.getX(p)+s);s+=l.count}let i=new D.BufferGeometry;return i.setAttribute("position",new D.Float32BufferAttribute(e,3)),i.setAttribute("normal",new D.Float32BufferAttribute(
n,3)),i.setAttribute("uv",new D.Float32BufferAttribute(a,2)),i.setIndex(o),i}import{fromCustomClient as Dn,BaseClient as Nn,BaseResponse as Bn}from"geotiff";import{parseShp as Cn,parseDbf as zn}from"shpjs";import In from"proj4";
var _n="832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com",jt="3D Maker Prediction",On="https://www.googleapis.com/auth/drive.r\
eadonly",ye="https://www.googleapis.com/drive/v3",te="application/vnd.google-apps.folder",Un="+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs",tt={token:null,
exp:0,headers:{},client:null,user:null,onExpired:null};function Fe(){return new Promise((t,e)=>{if(window.google&&google.accounts&&google.accounts.oauth2)
return t();let n=document.createElement("script");n.src="https://accounts.google.com/gsi/client",n.async=!0,n.onload=()=>t(),n.onerror=()=>e(new Error(
"Layanan login Google tidak bisa dimuat (cek internet)")),document.head.appendChild(n)})}async function Ke(){try{await Fe()}catch{}}function ee(t=""){
return new Promise(async(e,n)=>{try{await Fe()}catch(a){return n(a)}tt.client||(tt.client=google.accounts.oauth2.initTokenClient({client_id:_n,scope:On,
callback:()=>{}})),tt.client.callback=a=>{if(a.error)return n(new Error(a.error_description||a.error));tt.token=a.access_token,tt.exp=Date.now()+(Number(
a.expires_in||3600)-60)*1e3,tt.headers.Authorization="Bearer "+a.access_token,e(a)},tt.client.error_callback=a=>n(new Error(a&&a.type==="popup_closed"?
"Jendela login ditutup":a&&(a.message||a.type)||"Login gagal")),tt.client.requestAccessToken({prompt:t})})}function we(){tt.onExpired&&tt.onExpired()}async function We(t,e={}){let n=new URL(ye+t);for(let[o,s]of Object.entries(e))s!=null&&n.searchParams.set(
o,s);let a=await fetch(n,{headers:tt.headers});if(a.status===401)throw we(),new Error("Sesi login habis");if(!a.ok){let o=a.status+"";try{o=(await a.json()).
error.message}catch{}throw new Error("Drive: "+o)}return a.json()}async function Je(){let t=await We("/about",{fields:"user(displayName,emailAddress)"});
return tt.user=t.user,t.user}async function Ve(t){let e=[],n;do{let a=await We("/files",{q:t,pageToken:n,pageSize:1e3,supportsAllDrives:!0,includeItemsFromAllDrives:!0,
fields:"nextPageToken,files(id,name,mimeType,size,modifiedTime)"});e.push(...a.files),n=a.nextPageToken}while(n);return e}var Ot=t=>Ve(`'${t}' in pare\
nts and trashed=false`);async function xe(t){let e=await fetch(`${ye}/files/${t.id}?alt=media&supportsAllDrives=true`,{headers:tt.headers});if(e.status===
401)throw we(),new Error("Sesi login habis");if(!e.ok)throw new Error(`Gagal mengunduh ${t.name} (${e.status})`);return e.arrayBuffer()}var Gn=/^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
async function Me(){let t=await Ve(`name='${jt}' and mimeType='${te}' and trashed=false`);if(!t.length)throw new Error(`Folder "${jt}" tidak ditemukan\
 di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);let e=null;for(let n of t){let a=await Ot(n.id),o=a.filter(s=>s.mimeType===te&&Gn.
test(s.name));o.length&&(!e||o.length>e.sites.length)&&(e={root:n,kids:a,sites:o})}if(!e)throw new Error(`Folder "${jt}" ditemukan, tapi tidak berisi \
folder site (BMO1, BMO2, GMO, LMO, SMO).`);return e.sites.sort((n,a)=>n.name.localeCompare(a.name)),e}async function qe(t){let e=(await Ot(t.id)).filter(
a=>a.mimeType===te),n={};return await Promise.all(e.map(async a=>{n[a.name]=(await Ot(a.id)).filter(o=>o.mimeType!==te)})),n}var ge=class extends Bn{constructor(e,n){
super(),this.r=e,this.cr=n}get status(){return this.r.status}getHeader(e){let n=e.toLowerCase(),a=this.r.headers.get(n);return n==="content-range"?a||
this.cr:n==="content-type"?a||"application/octet-stream":a||void 0}async getData(){return this.r.arrayBuffer()}},be=class extends Nn{constructor(e){super(
`${ye}/files/${e.id}?alt=media&supportsAllDrives=true`),this.size=Number(e.size||0)}async request({headers:e={},signal:n}={}){let a=await fetch(this.url,
{headers:{...e,...tt.headers},signal:n});a.status===401&&we();let o,s=/bytes=(\d+)-(\d+)/.exec(e.Range||e.range||"");return s&&a.status===206&&this.size&&
(o=`bytes ${s[1]}-${Math.min(+s[2],this.size-1)}/${this.size}`),new ge(a,o)}};function Ee(t){return Dn(new be(t),{blockSize:128*1024,cacheSize:300})}function ne(t){
let e={};for(let n of t){let a=/^(.*)\.(shp|dbf|prj|cpg)$/i.exec(n.name);a&&((e[a[1]]=e[a[1]]||{})[a[2].toLowerCase()]=n)}return Object.entries(e).filter(
([,n])=>n.shp).map(([n,a])=>({base:n,...a}))}function Fn(t){if(!t)return null;let e=t.toUpperCase();if(e.includes("PROJCS")&&/UTM[_ ]ZONE[_ ]50N|ZONE 50N/.
test(e))return null;try{let n=In(t,Un);return a=>n.forward(a)}catch{return null}}function Ge(t,e){let n=a=>typeof a[0]=="number"?e(a):a.map(n);return{
...t,coordinates:n(t.coordinates)}}var Kn=t=>{let e=!0,n=a=>{typeof a[0]=="number"?Math.abs(a[0])<1e8&&Math.abs(a[1])<1e8||(e=!1):a.forEach(n)};return n(
t.coordinates),e};async function ae(t,e=xe){let[n,a,o,s]=await Promise.all([t.shp,t.dbf,t.prj,t.cpg].map(p=>p?e(p):null)),i=o?new TextDecoder().decode(
o):null,r=Cn(n),l=a?zn(a,s?new TextDecoder().decode(s):void 0):[],u=Fn(i),f=[];return r.forEach((p,m)=>{if(!p||!p.coordinates)return;let c={type:p.type,
coordinates:p.coordinates};c=Ge(c,x=>[x[0],x[1]]),u&&(c=Ge(c,u)),Kn(c)&&f.push({geometry:c,properties:l[m]||{}})}),{name:t.base,feats:f,crsNote:i?u?"d\
iubah ke UTM 50N":"UTM 50N":"tanpa .prj (dianggap UTM 50N)"}}function Ye(t){let e=/^(\d{4})_(\d{4})/.exec(t);if(e)return{key:e[1]+"-"+e[2],label:`${e[1]}\
\u2013${e[2]}`,sort:+e[2]*100+12};if(e=/^(\d{2})(\d{2})[_\s-]/.exec(t),e&&+e[2]>=1&&+e[2]<=12){let n=2e3+ +e[1];return{key:e[1]+e[2],label:`${["Jan","\
Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][+e[2]-1]} ${n}`,sort:n*100+ +e[2]}}return{key:t,label:t,sort:0}}var sn="v03.6",R=t=>document.getElementById(t),q=(t,e,n)=>Math.max(e,Math.min(n,t)),_=(t,e=1)=>Number(t).toLocaleString("id-ID",{minimumFractionDigits:e,
maximumFractionDigits:e}),ft=[62,74,60],ht=25;async function He(t){return $e(await Wn(t),t.name,t.size)}async function $e(t,e,n){let a=await t.getImageCount(),
o=[];for(let h=0;h<a;h++)o.push(await t.getImage(h));let s=o[0],i=(h,b)=>{try{return h.fileDirectory.getValue(b)}catch{return}},[r,l]=s.getOrigin(),[u,
f]=s.getResolution(),p=s.getWidth(),m=s.getHeight(),c={minx:r,maxy:l,maxx:r+p*u,miny:l+m*f},x=o.filter(h=>!((i(h,"NewSubfileType")||0)&4)).map(h=>({im:h,
w:h.getWidth(),h:h.getHeight(),res:u*p/h.getWidth()})).sort((h,b)=>h.res-b.res),g=s.getGeoKeys()||{};return{name:e,size:n,bounds:c,res:u,W:p,H:m,levels:x,
spp:s.getSamplesPerPixel(),nodata:s.getGDALNoData(),epsg:g.ProjectedCSTypeGeoKey||g.GeographicTypeGeoKey||null}}function rn(t,e){let n=t.levels[0];for(let a of t.
levels)a.res<=e*1.01&&(n=a);return n}function ln(t,e,n,a,o,s,i){let r=t.bounds,l=Math.floor((n-r.minx)/e.res)-i,u=Math.ceil((o-r.minx)/e.res)+i,f=Math.
floor((r.maxy-s)/e.res)-i,p=Math.ceil((r.maxy-a)/e.res)+i;return{c0:l,r0:f,c1:u,r1:p,cc0:q(l,0,e.w),cr0:q(f,0,e.h),cc1:q(u,0,e.w),cr1:q(p,0,e.h)}}function Ze(t){
return{...t,kind:"file",async heights(e,n,a,o,s,i){let r=(a-e)/(s-1),l=(o-n)/(i-1),u=rn(t,Math.min(r,l)),f=ln(t,u,e,n,a,o,2),p=new Float32Array(s*i),m=new Uint8Array(
s*i);if(f.cc1<=f.cc0||f.cr1<=f.cr0)return{h:p,ok:m};let c=await u.im.readRasters({window:[f.cc0,f.cr0,f.cc1,f.cr1],interleave:!0,samples:[0]}),x=f.cc1-
f.cc0,g=f.cr1-f.cr0,h=t.nodata,b=w=>w===h||w!==w||w<-1e3||w>9e3;for(let w=0;w<i;w++){let E=o-w*l,L=(t.bounds.maxy-E)/u.res-.5-f.cr0;for(let H=0;H<s;H++){
let T=e+H*r,P=(T-t.bounds.minx)/u.res-.5-f.cc0,d=q(Math.floor(P),0,x-2),v=q(Math.floor(L),0,g-2),k=q(P-d,0,1),$=q(L-v,0,1),N=v*x+d,O=c[N],V=c[N+1],j=c[N+
x],C=c[N+x+1],B=w*s+H;if(!(P<-.5||L<-.5||P>x-.5||L>g-.5))if(!b(O)&&!b(V)&&!b(j)&&!b(C))p[B]=(O*(1-k)+V*k)*(1-$)+(j*(1-k)+C*k)*$,m[B]=1;else{let I=[[O,
(1-k)*(1-$)],[V,k*(1-$)],[j,(1-k)*$],[C,k*$]].filter(lt=>!b(lt[0])).sort((lt,W)=>W[1]-lt[1]);I.length&&I[0][1]>.2&&(p[B]=I[0][0],m[B]=1)}}}return{h:p,
ok:m}}}}function Xe(t){return{...t,kind:"file",async image(e,n,a,o,s,i){let r=rn(t,Math.min((a-e)/s,(o-n)/i)),l=ln(t,r,e,n,a,o,1),u=document.createElement(
"canvas");u.width=s,u.height=i;let f=u.getContext("2d");if(f.fillStyle=`rgb(${ft})`,f.fillRect(0,0,s,i),l.cc1<=l.cc0||l.cr1<=l.cr0)return u;let p=await r.
im.readRGB({window:[l.cc0,l.cr0,l.cc1,l.cr1],interleave:!0}),m=l.cc1-l.cc0,c=l.cr1-l.cr0,x=document.createElement("canvas");x.width=m,x.height=c;let g=x.
getContext("2d"),h=g.createImageData(m,c),b=h.data;for(let T=0,P=0;T<m*c;T++,P+=3){let d=p[P],v=p[P+1],k=p[P+2];d+v+k<14?(b[T*4]=ft[0],b[T*4+1]=ft[1],
b[T*4+2]=ft[2]):(b[T*4]=d,b[T*4+1]=v,b[T*4+2]=k),b[T*4+3]=255}g.putImageData(h,0,0);let w=(e-t.bounds.minx)/r.res-l.cc0,E=(t.bounds.maxy-o)/r.res-l.cr0,
L=(a-e)/r.res,H=(o-n)/r.res;return f.imageSmoothingQuality="high",f.drawImage(x,w,E,L,H,0,0,s,i),u}}}function kt(t,e){let n=t*374761393+e*668265263|0;
return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function cn(t,e){let n=Math.floor(t),a=Math.floor(e),o=t-n,s=e-a,i=o*o*(3-2*o),r=s*s*(3-2*s);
return(kt(n,a)*(1-i)+kt(n+1,a)*i)*(1-r)+(kt(n,a+1)*(1-i)+kt(n+1,a+1)*i)*r}function Ut(t,e,n=4){let a=0,o=.5,s=1;for(let i=0;i<n;i++)a+=o*cn(t*s,e*s),s*=
2.03,o*=.5;return a}function Jn(){let a=[];for(let m=0;m<16;m++)a.push([500300+kt(m,1)*2600,100300+kt(m,2)*2600,160+kt(m,3)*260]);let o=(m,c,x=200)=>a.
some(([g,h,b])=>Math.hypot(m-g,c-h)<b+x),s=(m,c)=>o(m,c,0),i=[501700,101500],r=(m,c)=>{let x=(m-5e5)/1100,g=(c-1e5)/1100,h=150*Ut(x,g)+55*Math.pow(1-Math.
abs(Ut(x*2.1+3,g*2.1,3)*2-1),2)+8*Ut((m-5e5)/120,(c-1e5)/120,3),b=Math.hypot(m-i[0],c-i[1]);if(b<520){let w=Math.pow(1-b/520,1.1)*85;h-=w;let E=Math.floor(
h/8)*8;h=E+(h-E)*.12}return h},l={kind:"demo",name:"DUMMY_DTM (prosedural)",bounds:{minx:5e5,miny:1e5,maxx:503200,maxy:103200},res:1,epsg:32650,nodata:-9999,
spp:1,async heights(m,c,x,g,h,b){let w=new Float32Array(h*b),E=new Uint8Array(h*b),L=(x-m)/(h-1),H=(g-c)/(b-1);for(let T=0;T<b;T++)for(let P=0;P<h;P++){
let d=m+P*L,v=g-T*H;o(d,v)&&(w[T*h+P]=r(d,v),E[T*h+P]=1)}return{h:w,ok:E}}},u={kind:"demo",name:"DUMMY_Ortho (prosedural)",bounds:l.bounds,res:.5,spp:3,
async image(m,c,x,g,h,b){let w=document.createElement("canvas");w.width=h,w.height=b;let E=w.getContext("2d"),L=E.createImageData(h,b),H=L.data,T=(x-m)/
h,P=(g-c)/b;for(let d=0;d<b;d++)for(let v=0;v<h;v++){let k=m+(v+.5)*T,$=g-(d+.5)*P,N=(d*h+v)*4;if(!o(k,$)){H[N]=ft[0],H[N+1]=ft[1],H[N+2]=ft[2],H[N+3]=
255;continue}let O=Ut(k/60,$/60,3),V=cn(k/1.5,$/1.5),j=q((Ut(k/400+7,$/400)-.5)*5+(Math.hypot(k-i[0],$-i[1])<560?1:0),0,1),C=[38+45*O+18*V,78+55*O+20*
V,34+22*O+10*V],B=[150+40*V,128+34*V,102+28*V];for(let I=0;I<3;I++)H[N+I]=C[I]*(1-j)+B[I]*j;H[N+3]=255}return E.putImageData(L,0,0),w}},f=(m,c,x)=>{let g=[];
for(let h=0;h<=48;h++)g.push([m+x*Math.cos(h/48*2*Math.PI),c+x*Math.sin(h/48*2*Math.PI)]);return g},p={name:"DUMMY_batas",features:[...a.map(([m,c,x],g)=>({
jenis:"jamrek",rings:[f(m,c,x)],props:g%3?{NAMA_AREA:`Blok Contoh ${g+1}`,TAHUN_TANA:2017+g%8,JENIS_TANA:"Sengon Laut, Johar, Kayu Putih"}:{NAMA_AREA:`\
Blok Contoh ${g+1}`,TAHUN_TANA:2024,SENGON_LAU:900+g*37,JOHAR:700+g*21,KAYU_PUTIH:400+g*13,GEMPOL:120}}))]};return{dtm:l,ortho:u,batas:p,jam:s}}var ct=new M.WebGLRenderer(
{antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});ct.setPixelRatio(Math.min(devicePixelRatio,1.5));ct.setSize(innerWidth,innerHeight);
ct.toneMapping=M.ACESFilmicToneMapping;ct.toneMappingExposure=1;ct.shadowMap.enabled=!0;ct.shadowMap.type=M.PCFSoftShadowMap;document.body.prepend(ct.
domElement);var st=new M.Scene,Ne=new M.Color("#c9dbe3");st.fog=new M.Fog(Ne,700,3800);st.background=Ne;var it=new M.PerspectiveCamera(65,innerWidth/innerHeight,
.1,12e3);it.rotation.order="YXZ";var dn=ct.capabilities.getMaxAnisotropy(),Vn=(()=>{let e=document.createElement("canvas");e.width=e.height=512;let n=e.
getContext("2d"),a=n.createImageData(512,512),o=(i,r,l)=>{let u=Math.floor(i),f=Math.floor(r),p=i-u,m=r-f,c=p*p*(3-2*p),x=m*m*(3-2*m),g=(h,b)=>kt((h%l+
l)%l,(b%l+l)%l);return(g(u,f)*(1-c)+g(u+1,f)*c)*(1-x)+(g(u,f+1)*(1-c)+g(u+1,f+1)*c)*x};for(let i=0;i<512;i++)for(let r=0;r<512;r++){let l=0,u=.5,f=8;for(let x=0;x<
5;x++)l+=u*o(r/512*f,i/512*f,f),f*=2,u*=.5;let p=kt(r,i)*.25,m=q(.35+l*.55+p,0,1)*255,c=(i*512+r)*4;a.data[c]=m,a.data[c+1]=m,a.data[c+2]=m,a.data[c+3]=
255}n.putImageData(a,0,0);let s=new M.CanvasTexture(e);return s.wrapS=s.wrapT=M.RepeatWrapping,s.anisotropy=8,s})();function Le(t){return t.onBeforeCompile=
e=>{e.uniforms.detailMap={value:Vn},e.vertexShader=`varying vec3 vWPos;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform sampler2D detailMap; varying vec3 vWPos;
`+e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`)},t}{let t=new M.SphereGeometry(9e3,32,16),e=new M.ShaderMaterial({side:M.BackSide,
depthWrite:!1,fog:!1,uniforms:{top:{value:new M.Color("#4f8fcc")},hor:{value:Ne},sun:{value:new M.Vector3(.45,.62,.35).normalize()}},vertexShader:"var\
ying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 top; unifo\
rm vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); f\
loat s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}"}),n=new M.Mesh(t,e);n.
renderOrder=-1,st.add(n),st.userData.sky=n}st.add(new M.HemisphereLight("#eaf4ff","#5c5240",1.3));var nt=new M.DirectionalLight("#fff1d6",2.1);nt.castShadow=
!0;nt.shadow.mapSize.set(2048,2048);nt.shadow.bias=-4e-4;nt.shadow.normalBias=.6;Object.assign(nt.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,
far:900});var qn=new M.Vector3(.45,.62,.35).normalize();st.add(nt,nt.target);var A=null,Z=null,F={base:null,tiles:new Map,active:[],queue:0,loaded:0},
Rt=(t,e)=>[t-A.cx,A.cy-e],Ht=(t,e)=>[t+A.cx,A.cy-e],U=256,Dt=[{dist:260,seg:128,tex:512},{dist:900,seg:64,tex:256},{dist:2800,seg:32,tex:128}];function Yn(t,e,n,a){
let o=Float32Array.from(t),s=Uint8Array.from(e),i=0;for(let r=0;r<e.length;r++)i|=e[r];if(!i)return o;for(let r=0;r<400;r++){let l=0,u=Float32Array.from(
o),f=Uint8Array.from(s);for(let p=0;p<a;p++)for(let m=0;m<n;m++){let c=p*n+m;if(s[c])continue;let x=0,g=0;m>0&&s[c-1]&&(x+=o[c-1],g++),m<n-1&&s[c+1]&&
(x+=o[c+1],g++),p>0&&s[c-n]&&(x+=o[c-n],g++),p<a-1&&s[c+n]&&(x+=o[c+n],g++),g&&(u[c]=x/g,f[c]=1,l++)}if(o.set(u),s.set(f),!l)break}return o}async function Zn(t){
let e=A.dtm.bounds,n=e.maxx-e.minx,a=e.maxy-e.miny,o=Math.max(8,Math.max(n,a)/420),s=Math.ceil(n/o)+1,i=Math.ceil(a/o)+1;t("Membaca DTM ringkas\u2026");
let{h:r,ok:l}=await A.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,s,i),u=1e9,f=-1e9,p=0;for(let z=0;z<r.length;z++)l[z]&&(p++,r[z]<u&&(u=r[z]),r[z]>f&&(f=
r[z]));if(!p)throw new Error("DTM tidak berisi nilai elevasi yang valid.");let m=Yn(r,l,s,i),c=n/(s-1),x=a/(i-1);t("Menyiapkan medan ringkas\u2026");let g=3,
h=(s-1)*g+1,b=(i-1)*g+1,w=await A.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,h,b),E=new Float32Array(s*i);for(let z=0;z<i;z++)for(let Y=0;Y<s;Y++){let Q=1/0;
for(let dt=Math.max(0,z*g-g);dt<=Math.min(b-1,z*g+g);dt++)for(let xt=Math.max(0,Y*g-g);xt<=Math.min(h-1,Y*g+g);xt++){let It=dt*h+xt;w.ok[It]&&w.h[It]<
Q&&(Q=w.h[It])}let et=z*s+Y;E[et]=(Q<1/0?Math.min(Q,m[et]):m[et])-.6}t("Membaca foto udara ringkas\u2026");let L=2048,H=n>=a?L:Math.round(L*n/a),T=n>=
a?Math.round(L*a/n):L,P;A.ortho?P=await A.ortho.image(e.minx,e.miny,e.maxx,e.maxy,H,T):P=Xn(E,l,s,i,u,f,H,T);let d=new Float32Array(s*i*3),v=new Float32Array(
s*i*2);for(let z=0;z<i;z++)for(let Y=0;Y<s;Y++){let Q=z*s+Y,[et,dt]=Rt(e.minx+Y*c,e.maxy-z*x);d[Q*3]=et,d[Q*3+1]=E[Q],d[Q*3+2]=dt,v[Q*2]=Y/(s-1),v[Q*2+
1]=1-z/(i-1)}let k=new Uint32Array((s-1)*(i-1)*6),$=0;for(let z=0;z<i-1;z++)for(let Y=0;Y<s-1;Y++){let Q=z*s+Y,et=Q+1,dt=Q+s,xt=dt+1;k[$++]=Q,k[$++]=dt,
k[$++]=et,k[$++]=et,k[$++]=dt,k[$++]=xt}let N=new M.BufferGeometry;N.setAttribute("position",new M.BufferAttribute(d,3)),N.setAttribute("uv",new M.BufferAttribute(
v,2)),N.setIndex(new M.BufferAttribute(k,1)),N.computeVertexNormals();let O=new M.CanvasTexture(P);O.colorSpace=M.SRGBColorSpace,O.anisotropy=dn;let V=Math.
ceil(n/U),j=Math.ceil(a/U),C=new Uint8Array(V*j),B=new M.DataTexture(C,V,j,M.RedFormat,M.UnsignedByteType);B.magFilter=B.minFilter=M.NearestFilter,B.unpackAlignment=
1,B.generateMipmaps=!1,B.needsUpdate=!0;let I=new M.MeshStandardMaterial({map:O,roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:6});
I.onBeforeCompile=z=>{z.uniforms.tileMask={value:B},z.uniforms.tileInfo={value:new M.Vector4(A.cx-e.minx,A.cy-e.miny,V,j)},z.vertexShader=`varying vec\
3 vBW;
`+z.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vBW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),z.fragmentShader=`uniform sampler2D tileMask; uniform vec4 tileInfo; varying vec3 vBW;
`+z.fragmentShader.replace("void main() {",`void main() {
      vec2 ti = floor(vec2(vBW.x + tileInfo.x, tileInfo.y - vBW.z) / ${U}.0);
      if (ti.x >= 0.0 && ti.y >= 0.0 && ti.x < tileInfo.z && ti.y < tileInfo.w && texture2D(tileMask, (ti + 0.5) / tileInfo.zw).r > 0.5) discard;`)};let lt=new M.Mesh(
N,I);st.add(lt);let W=new M.Mesh(new M.PlaneGeometry(6e4,6e4),new M.MeshStandardMaterial({color:new M.Color(`rgb(${ft})`),roughness:1}));W.rotation.x=
-Math.PI/2,W.position.y=u-2,st.add(W),F.base={nx:s,ny:i,sx:c,sy:x,h:E,ok:l,zmin:u,zmax:f,canvas:P,mesh:lt,cellArea:c*x,nOk:p,maskData:C,maskTex:B,ntx:V};
let At=Math.ceil(n/U),zt=Math.ceil(a/U);for(let z=0;z<zt;z++)for(let Y=0;Y<At;Y++){let Q=e.minx+Y*U,et=e.miny+z*U,dt=Math.floor((Q-e.minx)/c),xt=Math.
ceil((Q+U-e.minx)/c),It=Math.floor((e.maxy-et-U)/x),Sn=Math.ceil((e.maxy-et)/x),ue=!1;for(let me=Math.max(0,It-1);me<=Math.min(i-1,Sn+1)&&!ue;me++)for(let pe=Math.
max(0,dt-1);pe<=Math.min(s-1,xt+1);pe++)if(l[me*s+pe]){ue=!0;break}if(!ue)continue;let[Rn,Hn]=Rt(Q+U/2,et+U/2),he={key:Y+","+z,ti:Y,tj:z,e0:Q,n0:et,cx:Rn,
cz:Hn,lod:-1,want:-1,loading:!1,mesh:null,h:null,seg:0};F.tiles.set(he.key,he),F.active.push(he)}}function Xn(t,e,n,a,o,s,i,r){let l=document.createElement(
"canvas");l.width=i,l.height=r;let u=l.getContext("2d"),f=document.createElement("canvas");f.width=n,f.height=a;let p=f.getContext("2d"),m=p.createImageData(
n,a);for(let c=0;c<a;c++)for(let x=0;x<n;x++){let g=c*n+x,h=g*4;if(!e[g]){m.data[h]=ft[0],m.data[h+1]=ft[1],m.data[h+2]=ft[2],m.data[h+3]=255;continue}
let b=(t[g]-o)/Math.max(1,s-o),w=t[Math.min(g+1,t.length-1)]-t[Math.max(g-1,0)],E=t[Math.min(g+n,t.length-1)]-t[Math.max(g-n,0)],L=q(.8-(w-E)*.02,.4,1.2);
m.data[h]=(110+90*b)*L,m.data[h+1]=(140+40*(1-b))*L,m.data[h+2]=(80+30*b)*L,m.data[h+3]=255}return p.putImageData(m,0,0),u.imageSmoothingEnabled=!0,u.
drawImage(f,0,0,i,r),l}function fn(t,e){let n=F.base,a=A.dtm.bounds,o=q((t-a.minx)/n.sx,0,n.nx-1.001),s=q((a.maxy-e)/n.sy,0,n.ny-1.001),i=o|0,r=s|0,l=o-
i,u=s-r,f=r*n.nx+i;return(n.h[f]*(1-l)+n.h[f+1]*l)*(1-u)+(n.h[f+n.nx]*(1-l)+n.h[f+n.nx+1]*l)*u}function Qn(t,e){let n=A.dtm.bounds,a=F.tiles.get(Math.
floor((t-n.minx)/U)+","+Math.floor((e-n.miny)/U));if(a&&a.h){let o=a.seg,s=U/o,i=o+1,r=q((t-a.e0)/s,0,o-1e-4),l=q((a.n0+U-e)/s,0,o-1e-4),u=r|0,f=l|0,p=r-
u,m=l-f,c=f*i+u;return(a.h[c]*(1-p)+a.h[c+1]*p)*(1-m)+(a.h[c+i]*(1-p)+a.h[c+i+1]*p)*m}return fn(t,e)}var rt=(t,e)=>{let[n,a]=Ht(t,e);return Qn(n,a)};function se(t,e){
let a=(rt(t+2,e)-rt(t-2,e))/4,o=(rt(t,e+2)-rt(t,e-2))/4;return Math.atan(Math.hypot(a,o))*180/Math.PI}function ie(t,e){let n=F.base,a=A.dtm.bounds,o=Math.
round((t-a.minx)/n.sx),s=Math.round((a.maxy-e)/n.sy);return o>=0&&s>=0&&o<n.nx&&s<n.ny&&!!n.ok[s*n.nx+o]}var un=Le(new M.MeshStandardMaterial({color:"\
#b9a37f",roughness:1,side:M.DoubleSide,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));function hn(t){let e=A.dtm.bounds,n=new Map,a=[];
t.forEach((o,s)=>{let i=o.coords,r=[];for(let f=0;f<i.length-1;f++){let[p,m]=i[f],[c,x]=i[f+1],g=Math.max(1,Math.ceil(Math.hypot(c-p,x-m)/2));for(let h=0;h<
g;h++)r.push(p+(c-p)*h/g,m+(x-m)*h/g)}let l=i[i.length-1];r.push(l[0],l[1]);let u=new Float64Array(r);a.push({P:u,w:o.width||7});for(let f=0;f<u.length;f+=
2){let p=Math.floor((u[f]-e.minx)/U)+","+Math.floor((u[f+1]-e.miny)/U),m=n.get(p);m||(m=new Set,n.set(p,m)),m.add(s)}}),A.roads=a,A.roadBins=n}function ta(t,e,n){
let a=A.roadBins&&A.roadBins.get(t.key);if(!a)return null;let o=U/n,s=n+1,i=t.e0,r=t.n0,l=2,u=(h,b)=>{let w=q((h-i)/o,0,n-1e-4),E=q((r+U-b)/o,0,n-1e-4),
L=w|0,H=E|0,T=w-L,P=E-H,d=H*s+L;return(e[d]*(1-T)+e[d+1]*T)*(1-P)+(e[d+s]*(1-T)+e[d+s+1]*T)*P},f=[],p=[],m=[];for(let h of a){let{P:b,w}=A.roads[h],E=[],
L=()=>{if(E.length>=2){let H=f.length/3,T=0,P=null;for(let d=0;d<E.length;d++){let v=u(E[d][0],E[d][1]),k=d&&Math.abs(v-P)>.6*Math.max(1,Math.hypot(E[d][0]-
E[d-1][0],E[d][1]-E[d-1][1]));P=v;let[$,N]=E[d],[O,V]=E[Math.max(0,d-1)],[j,C]=E[Math.min(E.length-1,d+1)],B=j-O,I=C-V,lt=Math.hypot(B,I)||1;B/=lt,I/=
lt,d&&(T+=Math.hypot($-E[d-1][0],N-E[d-1][1]));for(let W of[1,-1]){let At=$-I*w/2*W,zt=N+B*w/2*W,[z,Y]=Rt(At,zt);f.push(z,v+.12,Y),p.push(W>0?0:1,T/w)}
if(d&&!k){let W=H+(d-1)*2;m.push(W,W+1,W+2,W+1,W+3,W+2)}}}E=[]};for(let H=0;H<b.length;H+=2){let T=b[H],P=b[H+1];T>=i-l&&T<=i+U+l&&P>=r-l&&P<=r+U+l?E.
push([T,P]):E.length&&(E.push([T,P]),L())}L()}if(!m.length)return null;let c=new M.BufferGeometry;c.setAttribute("position",new M.Float32BufferAttribute(
f,3)),c.setAttribute("uv",new M.Float32BufferAttribute(p,2));let x=new Float32Array(f.length);for(let h=1;h<x.length;h+=3)x[h]=1;c.setAttribute("norma\
l",new M.BufferAttribute(x,3)),c.setIndex(m);let g=new M.Mesh(c,un);return g.receiveShadow=!0,g.renderOrder=1,g}function Pe(t){st.remove(t),t.traverse(
e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material!==un&&(e.material.map&&e.material.map.dispose(),e.material.dispose())})}async function ea(t,e){
let n=Dt[e],a=n.seg,o=a+1,s=t.e0,i=t.n0,[r,l]=await Promise.all([A.dtm.heights(s,i,s+U,i+U,o,o),A.ortho?A.ortho.image(s,i,s+U,i+U,n.tex,n.tex):null]),
u=r.h;for(let d=0;d<o;d++)for(let v=0;v<o;v++){let k=d*o+v;r.ok[k]||(u[k]=fn(s+v*U/a,i+U-d*U/a)-.3)}let f=o*o+4*o,p=new Float32Array(f*3),m=new Float32Array(
f*2),c=A.ortho?null:new Float32Array(f*3),x=U/a,g=(d,v,k,$)=>{let[N,O]=Rt(s+v*x,i+U-k*x);p[d*3]=N,p[d*3+1]=$,p[d*3+2]=O,m[d*2]=v/a,m[d*2+1]=1-k/a};for(let d=0;d<
o;d++)for(let v=0;v<o;v++)g(d*o+v,v,d,u[d*o+v]);let h=[];for(let d=0;d<o;d++)h.push([d,0]);for(let d=0;d<o;d++)h.push([a,d]);for(let d=a;d>=0;d--)h.push(
[d,a]);for(let d=a;d>=0;d--)h.push([0,d]);let b=[];for(let d=0;d<a;d++)for(let v=0;v<a;v++){let k=d*o+v,$=k+1,N=k+o,O=N+1;b.push(k,N,$,$,N,O)}let w=o*
o,E=[];for(let d=0;d<h.length&&w<f;d++){let[v,k]=h[d];g(w,v,k,u[k*o+v]-6),E.push([k*o+v,w]),w++}for(let d=0;d<E.length-1;d++){let[v,k]=E[d],[$,N]=E[d+
1];b.push(v,k,$,$,k,N)}let L=new M.BufferGeometry;L.setAttribute("position",new M.BufferAttribute(p.subarray(0,w*3),3)),L.setAttribute("uv",new M.BufferAttribute(
m.subarray(0,w*2),2)),L.setIndex(b);let H=new Float32Array(w*3);for(let d=0;d<o;d++)for(let v=0;v<o;v++){let k=u[d*o+Math.max(0,v-1)],$=u[d*o+Math.min(
a,v+1)],N=u[Math.max(0,d-1)*o+v],O=u[Math.min(a,d+1)*o+v],V=($-k)/(((v>0)+(v<a))*x),j=(O-N)/(((d>0)+(d<a))*x),C=Math.hypot(V,1,j),B=(d*o+v)*3;H[B]=-V/
C,H[B+1]=1/C,H[B+2]=-j/C}for(let[d,v]of E)H[v*3]=H[d*3],H[v*3+1]=H[d*3+1],H[v*3+2]=H[d*3+2];L.setAttribute("normal",new M.BufferAttribute(H,3));let T;
if(l){let d=new M.CanvasTexture(l);d.colorSpace=M.SRGBColorSpace,d.anisotropy=dn,d.wrapS=d.wrapT=M.ClampToEdgeWrapping,T=Le(new M.MeshStandardMaterial(
{map:d,roughness:1,metalness:0}))}else{let d=F.base,v=new M.Color,k=new Float32Array(w*3);for(let $=0;$<w;$++){let N=(p[$*3+1]-d.zmin)/Math.max(1,d.zmax-
d.zmin);v.setRGB(.43+.35*N,.55-.15*N,.31+.1*N,M.SRGBColorSpace),k[$*3]=v.r,k[$*3+1]=v.g,k[$*3+2]=v.b}L.setAttribute("color",new M.BufferAttribute(k,3)),
T=Le(new M.MeshStandardMaterial({vertexColors:!0,roughness:1}))}let P=new M.Mesh(L,T);if(P.receiveShadow=!0,e<=1&&A.roads){let d=ta(t,u,a);d&&P.add(d)}
return{mesh:P,h:u,seg:a}}function Qe(){let t=A.dtm.bounds,[e,n]=Ht(y.x,y.z);return F.tiles.get(Math.floor((e-t.minx)/U)+","+Math.floor((n-t.miny)/U))}
function mn(t,e){let n=F.base;!n||!n.maskData||(n.maskData[t.tj*n.ntx+t.ti]=e,n.maskTex.needsUpdate=!0)}function na(t){t.mesh&&(Pe(t.mesh),t.mesh=null,
t.h=null,t.lod=-1,mn(t,0))}var Ft=0,aa=3;function Vt(){if(!F.base)return;let t=y.x,e=y.z,a=1+(y.fly?Math.max(0,y.y-rt(t,e)):0)/250,o=[];for(let s of F.
active){let i=Math.max(0,Math.hypot(s.cx-t,s.cz-e)-U*.7),r=-1;for(let l=0;l<Dt.length;l++)if(i<Dt[l].dist*a){r=l;break}s.want=r,r<0&&s.mesh&&i>Dt[Dt.length-
1].dist*a*1.15&&na(s),r>=0&&r!==s.lod&&!s.loading&&!(s.failAt&&performance.now()-s.failAt<8e3)&&o.push([i,s])}o.sort((s,i)=>s[0]-i[0]),F.queue=o.length;
for(let[,s]of o){if(Ft>=aa)break;let i=s.want;s.loading=!0,Ft++,ea(s,i).then(r=>{if(Ft--,s.loading=!1,s.want<0){Pe(r.mesh);return}let l=s.mesh;s.mesh=
r.mesh,s.h=r.h,s.seg=r.seg,s.lod=i,st.add(r.mesh),l&&Pe(l),F.loaded++,mn(s,255)}).catch(r=>{Ft--,s.loading=!1,s.failAt=performance.now(),F.fail=(F.fail||
0)+1,F.lastErr=String(r&&r.message||r).slice(0,80),console.error("Petak gagal dimuat",s.key,r)})}}function tn(t,e){let n=[];for(let a of t.features||[]){
let o=a.geometry;if(!o)continue;let s=a.properties||{},i=String(s.jenis||s.JENIS||s.type||"batas"),r=o.type==="Polygon"?[o.coordinates]:o.type==="Mult\
iPolygon"?o.coordinates:[];for(let l of r)n.push({jenis:i,rings:l,props:s})}return{name:e,features:n}}function ve(t){for(let e of t.features){e.bb=[1e18,
1e18,-1e18,-1e18];for(let[n,a]of e.rings[0])e.bb[0]=Math.min(e.bb[0],n),e.bb[1]=Math.min(e.bb[1],a),e.bb[2]=Math.max(e.bb[2],n),e.bb[3]=Math.max(e.bb[3],
a)}t.kinds=[...new Set(t.features.map(e=>e.jenis))];for(let e of t.features)e.ha=e.rings.reduce((n,a,o)=>n+(o?-1:1)*Math.abs(oa(a)),0)/1e4,e.rec||(e.rec=
{props:e.props||{},period:e.period||"",file:""}),e.rec.ha=(e.rec.ha||0)+e.ha,(e.rec.parts=e.rec.parts||[]).push(e);t.recs=[...new Set(t.features.filter(
e=>/jamrek/i.test(e.jenis)).map(e=>e.rec))];for(let e of t.recs){e.info=ca(e);let n=[1e18,1e18,-1e18,-1e18];for(let o of e.parts)n=[Math.min(n[0],o.bb[0]),
Math.min(n[1],o.bb[1]),Math.max(n[2],o.bb[2]),Math.max(n[3],o.bb[3])];e.bb=n;let a=e.parts.reduce((o,s)=>s.ha>o.ha?s:o);e.lab=sa(a)}return t}function oa(t){
let e=0;for(let n=0,a=t.length-1;n<t.length;a=n++)e+=(t[a][0]+t[n][0])*(t[a][1]-t[n][1]);return e/2}function sa(t){let[e,n,a,o]=t.bb,s=(e+a)/2,i=(n+o)/
2,r=t.rings[0];if(qt(r,s,i))return[s,i];let l=[r[0][0],r[0][1]],u=0;for(let f=1;f<10;f++){let p=n+(o-n)*f/10,m=[];for(let c=0,x=r.length-1;c<r.length;x=
c++){let[g,h]=r[c],[b,w]=r[x];h>p!=w>p&&m.push(g+(p-h)*(b-g)/(w-h))}m.sort((c,x)=>c-x);for(let c=0;c+1<m.length;c+=2)m[c+1]-m[c]>u&&(u=m[c+1]-m[c],l=[
(m[c]+m[c+1])/2,p])}return l}var ia={SENGON_LAU:"Sengon Laut",SENGON_BUT:"Sengon Buto",KAYU_PUTIH:"Kayu Putih",KAYU_AFRIK:"Kayu Afrika",BALIK_ANGI:"Ba\
lik Angin",JARAK_PAYU:"Jarak Payung",MACARANG:"Mahang (Macaranga)"},ra=/^(OBJECTID|FID|ID|SITE|BLOK|NAMA|LUAS|TAHUN|BULAN|JARAK_TANA|KEBERHASIL|KETERANGAN|LAYER|EASTING|NORTHING|SHAPE|SPOT|JALUR|HYDRO|PATH|JUMLAH|TOTAL|PERSEN|KODE|NO\b)/i,
Mt=(t,e)=>{for(let n of e){let a=t[n];if(a!=null&&String(a).trim()!==""&&String(a).trim()!=="0")return a}return null},la=t=>ia[t.toUpperCase()]||t.replace(
/_/g," ").toLowerCase().replace(/\b\w/g,e=>e.toUpperCase());function ca(t){let e={};for(let[i,r]of Object.entries(t.props||{}))e[i.toUpperCase()]=typeof r==
"string"?r.trim():r;let n=Mt(e,["TAHUN_TANA","TAHUN_TANAM","THN_TANAM","TAHUN"]);if(n&&(n=String(Math.round(+n)||n)),!n){let i=/(20\d\d)/.exec(String(
e.PATH||"")+" "+(t.file||""));(i&&!/^\d{4}_\d{4}/.test(t.file||"")||i&&e.PATH)&&(n=i[1])}let a=+Mt(e,["LUAS_AREAL","LUAS_HA","LUAS","LUAS_ARE_1"])||null,
o=[];for(let[i,r]of Object.entries(e)){if(ra.test(i))continue;let l=typeof r=="number"?r:/^\s*\d+(\.0+)?\s*$/.test(String(r??""))?+r:NaN;l>0&&o.push([
la(i),Math.round(l)])}o.sort((i,r)=>r[1]-i[1]);let s=Mt(e,["JENIS_TANA","JENIS_TANAM","JENIS"]);return{nama:Mt(e,["NAMA_AREA","NAMA","NAMA_BLOK"])||"",
blok:Mt(e,["BLOK"])||"",tahun:n||"",luasAttr:a,bulan:Mt(e,["BULAN_TANA","BULAN_TANAM"])||"",jarak:Mt(e,["JARAK_TANA","JARAK_TANAM"])||"",hasil:Mt(e,["\
KEBERHASIL"])||"",sulam:Mt(e,["TAHUN_STL"])?`${Math.round(+e.TAHUN_STL)}${e.BULAN_STL?" \xB7 "+e.BULAN_STL:""}`:"",sp:o,jenisTeks:s?String(s).split(/\s*,\s*/).
filter(Boolean):[]}}function da(t){let e=t.info,n=e.sp.reduce((o,s)=>o+s[1],0),a=`<div class="ck">AREA JAMREK</div><h3>${at(e.nama||"Tanpa nama")}</h3\
><div class="cs">${e.blok?"Blok "+at(e.blok)+" \xB7 ":""}${at(t.period||"")}</div><table>
    <tr><td>Tahun tanam</td><td><b>${at(e.tahun||"\u2014")}</b>${e.bulan?`<br><span class="cs">${at(e.bulan)}</span>`:""}</td></tr>
    <tr><td>Luas</td><td><b>${_(e.luasAttr||t.ha,2)} ha</b>${e.luasAttr?`<br><span class="cs">dari atribut \xB7 luas gambar ${_(t.ha,2)} ha</span>`:'<\
br><span class="cs">dihitung dari batas</span>'}</td></tr>
    ${e.jarak?`<tr><td>Jarak tanam</td><td>${at(e.jarak)} m</td></tr>`:""}${e.hasil?`<tr><td>Keberhasilan</td><td>${at(e.hasil)}</td></tr>`:""}${e.sulam?
`<tr><td>Sulam</td><td>${at(e.sulam)}</td></tr>`:""}
    ${t.parts.length>1?`<tr><td>Bagian</td><td>${t.parts.length} poligon</td></tr>`:""}</table>`;return e.sp.length?a+=`<h4>Jenis & jumlah pohon</h4><\
table>${e.sp.map(([o,s])=>`<tr><td>${at(o)}</td><td>${s.toLocaleString("id-ID")} batang</td></tr>`).join("")}<tr><td><b>Total</b></td><td><b>${n.toLocaleString(
"id-ID")} batang</b>${e.luasAttr||t.ha?` \xB7 ${_(n/(e.luasAttr||t.ha),0)}/ha`:""}</td></tr></table><div class="hint">Sumber: atribut boundary jamrek.\
</div>`:e.jenisTeks.length?a+=`<h4>Jenis tanaman</h4><div class="cs" style="margin-top:4px">${e.jenisTeks.map(at).join(", ")}</div><div class="hint">J\
umlah per jenis belum ada di atribut; nanti dihitung dari SHP titik tanam.</div>`:a+='<div class="hint">Jenis & jumlah pohon belum ada; nanti dihitung\
 dari SHP titik tanam.</div>',a}function Be(t,e){if(!A.batas||!A.batas.recs)return null;let n=null;for(let a of A.batas.features)!/jamrek/i.test(a.jenis)||
t<a.bb[0]||t>a.bb[2]||e<a.bb[1]||e>a.bb[3]||qt(a.rings[0],t,e)&&!a.rings.slice(1).some(o=>qt(o,t,e))&&(!n||a.ha<n.ha)&&(n=a);return n?n.rec:null}function qt(t,e,n){
let a=!1;for(let o=0,s=t.length-1;o<t.length;s=o++){let[i,r]=t[o],[l,u]=t[s];r>n!=u>n&&e<(l-i)*(n-r)/(u-r)+i&&(a=!a)}return a}function Ce(t,e){if(!A.batas)
return null;let n=new Set;for(let a of A.batas.features)t<a.bb[0]||t>a.bb[2]||e<a.bb[1]||e>a.bb[3]||qt(a.rings[0],t,e)&&!a.rings.slice(1).some(o=>qt(o,
t,e))&&n.add(a.jenis);return n}var fa=t=>/jamrek/i.test(t)?"#ffdf5a":/buffer/i.test(t)?"rgba(95,200,255,.8)":/koridor/i.test(t)?"rgba(95,200,255,.45)":
/iup/i.test(t)?"#ff4b3e":"#ff9f43",ua=t=>/jamrek/i.test(t)?"area jamrek":/buffer/i.test(t)?"buffer 200 m":/koridor/i.test(t)?"koridor jalan":t,y={x:0,
z:0,y:0,vy:0,yaw:0,pitch:-.08,fly:!1,onGround:!1},ha=1.65,ot={},yt=!1,Ct=!0,mt=!1,ke=!1,ut=!1,gt=!1;addEventListener("keydown",t=>{if(yt){if(t.code===
"Tab"){t.preventDefault(),le();return}if(ot[t.code]=!0,!(Ct&&!mt))switch(t.code){case"KeyE":Ie();break;case"KeyR":X("Aksi sulam/pupuk aktif setelah ti\
tik tanam dimuat");break;case"KeyF":y.fly=!y.fly,y.vy=0,y.fly&&(y.y+=25),X(y.fly?"\u{1F681} Mode drone \xB7 Space naik, C turun, Shift cepat":"\u{1F6B6} Mode\
 jalan kaki");break;case"KeyG":pn(y.x,y.z);break;case"KeyM":Bt();break;case"KeyH":ke=!ke,document.body.classList.toggle("nohud",ke);break;case"KeyB":ma();
break;case"KeyK":J.auto?(J.auto=!1,Nt(0,"manual")):J.level<2?Nt(J.level+1,"manual"):(J.auto=!0,Nt(1,"manual"));break;case"KeyV":Z&&(Z.setVisible(!Z.visible),
Z.update(it.position,y.fly,!0),X(Z.visible?"\u{1F333} Pohon: tampil":"Pohon: sembunyi"));break;case"KeyQ":gn();break;case"BracketRight":case"BracketLe\
ft":X("Prediksi per tahun aktif setelah titik tanam dimuat");break;case"Space":!y.fly&&y.onGround&&(y.vy=5.2,y.onGround=!1),t.preventDefault();break}}});
addEventListener("keyup",t=>{ot[t.code]=!1});addEventListener("blur",()=>{for(let t in ot)ot[t]=!1});var Lt=ct.domElement;function re(){try{let t=Lt.requestPointerLock&&
Lt.requestPointerLock();t&&t.catch&&t.catch(()=>je())}catch{je()}}function je(){mt||(mt=!0,X("Klik-tahan & geser mouse untuk melihat sekeliling")),De(
!1)}document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===Lt?(mt=!1,De(!1)):!mt&&!ut&&!gt&&De(!0)});document.addEventListener(
"pointerlockerror",je);var ze=!1;Lt.addEventListener("mousedown",t=>{if(yt){if(document.pointerLockElement===Lt){t.button===0&&Ie();return}mt&&(ze=!0)}});
addEventListener("mouseup",()=>ze=!1);Lt.addEventListener("contextmenu",t=>t.preventDefault());addEventListener("mousemove",t=>{let e=document.pointerLockElement===
Lt;if(!e&&!(mt&&ze))return;let n=e?.0022:.004;y.yaw-=t.movementX*n,y.pitch=q(y.pitch-t.movementY*n,-1.5,1.5)});function De(t){Ct=t,R("pause").classList.
toggle("show",t&&yt&&!ut&&!gt)}R("pause").onclick=()=>re();var bt=[],Kt=!0;function pn(t,e){let n=rt(t,e),a=se(t,e);if(bt.some(p=>Math.hypot(p.x-t,p.z-
e)<2.5)){X("Sudah ada penanda di dekat sini");return}let o=new M.Group;o.position.set(t,n,e);let s=new M.Mesh(new M.CylinderGeometry(.03,.03,2,6),new M.MeshStandardMaterial(
{color:"#ddd"}));s.position.y=1,o.add(s);let i=new M.Mesh(new M.PlaneGeometry(.7,.45),new M.MeshStandardMaterial({color:a>ht?"#e0322b":"#f2c641",side:M.DoubleSide}));
i.position.set(.35,1.75,0),o.add(i),o.visible=Kt,st.add(o);let[r,l]=Ht(t,e),u=Ce(r,l),f={x:t,z:e,y:n,slope:a,E:r,N:l,obj:o,zone:u&&u.size?[...u].join(
", "):"di luar batas",id:"P-"+String(bt.length+1).padStart(2,"0")};bt.push(f),X(`\u{1F6A9} ${f.id}: lereng ${_(a)}\xB0 ${a>ht?"\u2014 melebihi batas "+
ht+"\xB0":"\u2014 masih \u2264 "+ht+"\xB0"}`,a>ht?"bad":"ok")}function ma(){Kt=!Kt,bt.forEach(t=>t.obj.visible=Kt),X(Kt?"Penanda: tampil":"Penanda: se\
mbunyi")}var $t=null,Wt=null,Gt=new M.Vector3;function pa(){it.getWorldDirection(Gt);let t=it.position,e=null,n=1e9;for(let a of bt){let o=new M.Vector3(
a.x,a.y+1.4,a.z),s=o.clone().sub(t),i=s.length();if(i>8)continue;let r=Gt.angleTo(s);r>Math.atan2(.7,i)+.05||r+i*.05<n&&(n=r+i*.05,e={kind:"flag",ref:a,
p:o})}if(!e)for(let a=.5;a<30;a+=.25){let o=t.x+Gt.x*a,s=t.y+Gt.y*a,i=t.z+Gt.z*a;if(s<=rt(o,i)+.05){e={kind:"ground",p:new M.Vector3(o,s,i)};break}}return e}
function ga(t){return t?t.kind==="flag"?`<b>[E]</b> Periksa penanda <small>${t.ref.id}</small>`:"<b>[E]</b> Periksa titik tanah":""}function Ie(){let t=$t;
if(!t)return;let e;if(t.kind==="flag"){let n=t.ref;e=`<div class="ck">PENANDA</div><h3>${n.id}</h3><div class="cs">${n.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${_(n.E,1)} \xB7 N ${_(n.N,1)}</td></tr><tr><td>Elevasi</td><td>${_(n.y,2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${n.slope>ht?"bad":"ok"}">${_(n.slope)}\xB0</span></td></tr></table>`}else{let n=t.p,[a,o]=Ht(n.x,n.z),
s=se(n.x,n.z),i=Ce(a,o);e=`<div class="ck">TITIK TANAH</div><h3>${_(rt(n.x,n.z),2)} m dpl</h3><div class="cs">${i&&i.size?[...i].join(", "):ie(a,o)?"d\
i luar batas":"di luar data DTM"}</div><table>
      <tr><td>Koordinat</td><td>E ${_(a,1)} \xB7 N ${_(o,1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${s>ht?"bad":s>15?"warn":"ok"}">${_(s)}\
\xB0</span> (${_(Math.tan(s*Math.PI/180)*100,0)}%)</td></tr>
      <tr><td>Jarak</td><td>${_(it.position.distanceTo(n),1)} m</td></tr></table>`;let r=Be(a,o);if(r){let l=r.info;e+=`<table><tr><td>Area jamrek</td\
><td><b>${at(l.nama||"\u2014")}</b></td></tr><tr><td>Tahun tanam</td><td>${at(l.tahun||"\u2014")}</td></tr><tr><td>Luas</td><td>${_(l.luasAttr||r.ha,2)}\
 ha</td></tr></table><div class="hint">Detail jenis & jumlah pohon: buka peta (M) lalu klik area ini.</div>`}else e+='<div class="hint">Tekan G untuk \
menancapkan penanda di posisi berdiri.</div>'}Wt=t,R("card").innerHTML=e,R("card").classList.add("show")}function gn(){Wt=null,R("card").classList.remove(
"show")}function bn(){let t=F.base,e=t.nOk*t.cellArea/1e4,n=bt.filter(o=>o.slope>ht).length,a=`<h2>Laporan \xB7 ${A.site}</h2><div class="cs">${new Date().
toLocaleString("id-ID")} \xB7 3D Maker Prediction ${sn}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${A.dtm.name}</td></tr><tr><td>Ortho</td><td>${A.ortho?A.ortho.name:"\u2014"}</td></tr><tr><td>Batas</td><td\
>${A.batas?A.batas.name:"\u2014"}</td></tr>
  <tr><td>Sistem koordinat</td><td>${A.dtm.epsg?"EPSG:"+A.dtm.epsg:"tidak diketahui"}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${_(e,0)} ha</\
td></tr>
  <tr><td>Rentang elevasi</td><td>${_(t.zmin,1)} s.d. ${_(t.zmax,1)} m</td></tr></table>
  <h4>Penanda lapangan (${bt.length}, ${n} melebihi ${ht}\xB0)</h4>`;return a+=bt.length?`<table>${bt.map(o=>`<tr><td>${o.id}</td><td>E ${_(o.E,1)} \xB7 \
N ${_(o.N,1)} \xB7 ${_(o.y,1)} m \xB7 lereng ${_(o.slope)}\xB0 \xB7 ${o.zone}</td></tr>`).join("")}</table>`:'<div class="cs">Belum ada penanda. Tekan\
 G di lapangan.</div>',a}function ba(){let t=document.createElement("div");return t.innerHTML=bn().replace(/<\/tr>/g,`
`).replace(/<\/td><td>/g,": ").replace(/<\/h[24]>/g,`
`),t.textContent}function le(){gt=!gt,R("report").classList.toggle("show",gt),gt?(document.pointerLockElement&&document.exitPointerLock(),R("pause").classList.
remove("show"),R("reportBody").innerHTML=bn()):mt||re()}R("reportClose").onclick=()=>le();R("reportCopy").onclick=()=>{navigator.clipboard&&navigator.
clipboard.writeText(ba()).then(()=>X("Laporan disalin","ok")).catch(()=>X("Gagal menyalin","bad"))};function X(t,e=""){let n=document.createElement("d\
iv");n.className="toast "+e,n.innerHTML=t,R("toasts").appendChild(n),setTimeout(()=>n.classList.add("out"),3400),setTimeout(()=>n.remove(),3900)}var yn=R(
"minimap"),Et=yn.getContext("2d"),K=R("bigmap"),G=K.getContext("2d");function wn(t,e,n){if(A.roads){t.strokeStyle="rgba(235,215,170,.9)",t.lineWidth=Math.
max(1.2,n*.9);for(let a of A.roads){t.beginPath();for(let r=0;r<a.P.length;r+=8){let[l,u]=e(a.P[r],a.P[r+1]);r?t.lineTo(l,u):t.moveTo(l,u)}let o=a.P.length,
[s,i]=e(a.P[o-2],a.P[o-1]);t.lineTo(s,i),t.stroke()}}if(A.batas){for(let a of A.batas.features){t.strokeStyle=fa(a.jenis),t.lineWidth=/buffer|koridor/i.
test(a.jenis)?1:/iup/i.test(a.jenis)?n*1.6:n,t.setLineDash(/iup/i.test(a.jenis)?[8,5]:[]);for(let o of a.rings)t.beginPath(),o.forEach(([s,i],r)=>{let[
l,u]=e(s,i);r?t.lineTo(l,u):t.moveTo(l,u)}),t.stroke()}t.setLineDash([])}}function xn(t,e){for(let n of bt){let[a,o]=e(n.E,n.N);t.fillStyle=n.slope>ht?
"#e0322b":"#f2c641",t.fillRect(a-2,o-7,6,4),t.fillStyle="#fff",t.fillRect(a-2,o-7,1,9)}}function Mn(t,e,n,a=1){t.save(),t.translate(e,n),t.rotate(-y.yaw),
t.fillStyle="#ff7a1a",t.strokeStyle="#fff",t.lineWidth=2,t.beginPath(),t.moveTo(0,-9*a),t.lineTo(6*a,7*a),t.lineTo(0,3*a),t.lineTo(-6*a,7*a),t.closePath(),
t.fill(),t.stroke(),t.restore()}function ya(){let t=yn.width,e=300,n=t/(2*e),a=A.dtm.bounds,o=F.base.canvas,[s,i]=Ht(y.x,y.z);Et.fillStyle=`rgb(${ft})`,
Et.fillRect(0,0,t,t);let r=o.width/(a.maxx-a.minx),l=o.height/(a.maxy-a.miny);Et.drawImage(o,(s-e-a.minx)*r,(a.maxy-i-e)*l,2*e*r,2*e*l,0,0,t,t);let u=(f,p)=>[
(f-s+e)*n,(i-p+e)*n];wn(Et,u,1.5),xn(Et,u),Mn(Et,t/2,t/2),Et.fillStyle="#fff",Et.font="bold 12px Segoe UI",Et.fillText("U",t/2-4,13)}var S={e0:0,n0:0,
e1:1,n1:1,sel:null,img:null,imgView:null,tm:0,drag:null};function En(){let t=A.dtm.bounds;Object.assign(S,{e0:t.minx,n0:t.miny,e1:t.maxx,n1:t.maxy}),ce()}
function ce(){let t=(S.e0+S.e1)/2,e=(S.n0+S.n1)/2,n=K.width/K.height,a=S.e1-S.e0,o=S.n1-S.n0;a/o>n?o=a/n:a=o*n,Object.assign(S,{e0:t-a/2,e1:t+a/2,n0:e-
o/2,n1:e+o/2})}function pt(t,e){return[(t-S.e0)/(S.e1-S.e0)*K.width,(S.n1-e)/(S.n1-S.n0)*K.height]}function de(t,e){return[S.e0+t/K.width*(S.e1-S.e0),
S.n1-e/K.height*(S.n1-S.n0)]}function _e(t,e=K.width/2,n=K.height/2){let a=A.dtm.bounds,[o,s]=de(e,n),i=Math.max(a.maxx-a.minx,(a.maxy-a.miny)*K.width/
K.height)*1.2,r=(S.e1-S.e0)*t;r=q(r,150,i);let l=r/(S.e1-S.e0);Object.assign(S,{e0:o-(o-S.e0)*l,e1:o+(S.e1-o)*l,n0:s-(s-S.n0)*l,n1:s+(S.n1-s)*l}),wt(),
Zt()}function Zt(){clearTimeout(S.tm),A.ortho&&(S.tm=setTimeout(async()=>{let t={e0:S.e0,n0:S.n0,e1:S.e1,n1:S.n1},e=A.dtm.bounds;if(t.e1-t.e0>(e.maxx-
e.minx)*.7){S.img=null;return}try{let n=await A.ortho.image(t.e0,t.n0,t.e1,t.n1,K.width,K.height);ut&&t.e0===S.e0&&t.n1===S.n1&&t.e1===S.e1&&(S.img=n,
S.imgView=t,wt())}catch{}},300))}function wt(){let t=A.dtm.bounds,e=F.base.canvas,n=K.width,a=K.height;G.fillStyle=`rgb(${ft})`,G.fillRect(0,0,n,a);let o=e.
width/(t.maxx-t.minx),s=e.height/(t.maxy-t.miny),[i,r]=pt(t.minx,t.maxy),[l,u]=pt(t.maxx,t.miny);if(G.imageSmoothingEnabled=!0,G.drawImage(e,0,0,e.width,
e.height,i,r,l-i,u-r),S.img){let w=S.imgView,[E,L]=pt(w.e0,w.n1),[H,T]=pt(w.e1,w.n0);G.drawImage(S.img,E,L,H-E,T-L)}let f=(t.maxx-t.minx)/(S.e1-S.e0);
if(wn(G,pt,f>3?2:1.5),S.sel){G.fillStyle="rgba(255,223,90,.28)",G.strokeStyle="#fff",G.lineWidth=2.5;for(let w of S.sel.parts){G.beginPath();for(let E of w.
rings)E.forEach(([L,H],T)=>{let[P,d]=pt(L,H);T?G.lineTo(P,d):G.moveTo(P,d)});G.fill("evenodd"),G.stroke()}}if(A.batas&&A.batas.recs&&f>2.2){G.font=`70\
0 ${f>6?13:11}px Segoe UI, sans-serif`,G.textAlign="center",G.textBaseline="middle";for(let w of A.batas.recs){let[E,L]=pt(w.lab[0],w.lab[1]);if(E<-40||
L<-20||E>n+40||L>a+20)continue;let[H]=pt(w.bb[0],0),[T]=pt(w.bb[2],0);if(T-H<26)continue;let P=w.info.tahun||"?",d=f>6&&w.info.nama?`${P} \xB7 ${w.info.
nama}`:P,v=G.measureText(d).width+10;G.fillStyle="rgba(20,24,18,.72)",G.fillRect(E-v/2,L-9,v,18),G.fillStyle="#ffdf5a",G.fillText(d,E,L)}G.textAlign="\
start",G.textBaseline="alphabetic"}xn(G,pt);let[p,m]=Ht(y.x,y.z),[c,x]=pt(p,m);Mn(G,c,x,1.3);let g=(S.e1-S.e0)/n,h=[50,100,200,500,1e3,2e3,5e3].find(w=>w/
g>70)||5e3,b=h/g;G.fillStyle="rgba(20,24,18,.7)",G.fillRect(10,a-30,b+20,22),G.fillStyle="#fff",G.fillRect(20,a-14,b,3),G.font="600 11px Segoe UI, san\
s-serif",G.fillText(h>=1e3?h/1e3+" km":h+" m",20,a-18)}function Oe(t){S.sel=t;let e=R("mapInfo");if(!t){e.classList.remove("show"),wt();return}e.innerHTML=
da(t)+'<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="selGo">Pindah ke sini</button><button class="btn sec" \
id="selZoom">Perbesar</button><button class="btn sec" id="selClose">Tutup</button></div>',e.classList.add("show"),R("selGo").onclick=()=>{let[n,a]=t.lab;
fe(n,a),X("\u{1F4CD} Pindah ke "+at(t.info.nama||"area jamrek")),Bt()},R("selZoom").onclick=()=>{Object.assign(S,{e0:t.bb[0]-60,n0:t.bb[1]-60,e1:t.bb[2]+
60,n1:t.bb[3]+60}),ce(),wt(),Zt()},R("selClose").onclick=()=>Oe(null),wt()}function Bt(){if(ut=!ut,R("map").classList.toggle("show",ut),ut){document.pointerLockElement&&
document.exitPointerLock(),R("pause").classList.remove("show");let t=A.dtm.bounds,e=(t.maxx-t.minx)/(t.maxy-t.miny),n=innerWidth*.9,a=n/e;a>innerHeight*
.82&&(a=innerHeight*.82,n=a*e),n=Math.max(n,Math.min(innerWidth*.9,760)),a=Math.min(innerHeight*.82,Math.max(a,420));let o=K.width!==Math.round(n)||K.
height!==Math.round(a)||!S.init;K.width=Math.round(n),K.height=Math.round(a),o?(S.init=!0,En(),S.img=null):ce(),wt(),Zt()}else clearTimeout(S.tm),mt||
re()}var Xt=t=>{let e=K.getBoundingClientRect();return[(t.clientX-e.left)*K.width/e.width,(t.clientY-e.top)*K.height/e.height]};K.addEventListener("wh\
eel",t=>{t.preventDefault();let[e,n]=Xt(t);_e(Math.pow(1.0015,t.deltaY),e,n)},{passive:!1});K.addEventListener("pointerdown",t=>{if(t.button!==0)return;
let[e,n]=Xt(t);S.drag={u:e,v:n,e0:S.e0,n0:S.n0,e1:S.e1,n1:S.n1,moved:!1},K.setPointerCapture(t.pointerId)});K.addEventListener("pointermove",t=>{let[e,
n]=Xt(t);if(S.drag){let s=S.drag;if(Math.hypot(e-s.u,n-s.v)>4&&(s.moved=!0,K.style.cursor="grabbing"),s.moved){let i=(s.e1-s.e0)/K.width,r=(e-s.u)*i,l=(n-
s.v)*i;Object.assign(S,{e0:s.e0-r,e1:s.e1-r,n0:s.n0+l,n1:s.n1+l}),wt()}return}let[a,o]=de(e,n);K.style.cursor=Be(a,o)?"pointer":"default"});K.addEventListener(
"pointerup",t=>{let e=S.drag;if(S.drag=null,K.style.cursor="default",!e)return;if(e.moved){Zt();return}let[n,a]=Xt(t),[o,s]=de(n,a);Oe(Be(o,s))});K.addEventListener(
"dblclick",t=>{let[e,n]=Xt(t),[a,o]=de(e,n);if(!ie(a,o)){X("Lokasi itu di luar data DTM","bad");return}fe(a,o),X("\u{1F4CD} Pindah lokasi"),wt()});R("\
mapZin").onclick=()=>_e(1/1.6);R("mapZout").onclick=()=>_e(1.6);R("mapFit").onclick=()=>{En(),S.img=null,wt()};R("mapMe").onclick=()=>{let[t,e]=Ht(y.x,
y.z),n=900;Object.assign(S,{e0:t-n/2,e1:t+n/2,n0:e-n/2,n1:e+n/2}),ce(),wt(),Zt()};R("mapClose").onclick=()=>Bt();addEventListener("keydown",t=>{if(ut&&
t.code==="KeyM"&&Ct&&Bt(),t.code==="Escape"&&(ut||gt)){if(ut&&S.sel){Oe(null);return}ut&&Bt(),gt&&le()}});function fe(t,e){let[n,a]=Rt(t,e);y.x=n,y.z=
a,y.vy=0,y.y=rt(n,a)+(y.fly?40:0),Vt()}function wa(){let t=(Math.atan2(-Math.sin(y.yaw),Math.cos(y.yaw))*180/Math.PI+360)%360,e={0:"U",45:"TL",90:"T",
135:"TG",180:"S",225:"BD",270:"B",315:"BL"},n="",a=100;for(let o=0;o<360;o+=15){let s=(o-t+540)%360-180;if(Math.abs(s)>a)continue;let i=e[o];n+=`<span\
 style="left:${50+s/a*50}%" class="${i?"L":""}">${i||"\xB7"}</span>`}R("compass").innerHTML=n+`<b>${Math.round(t)}\xB0</b>`}var vn=[{name:"Rendah",pr:.75,
shadow:!1,lod:[170,600,1600],r0:10,l0:25,r1:280,l1:7e3,fog:2200},{name:"Sedang",pr:1,shadow:!0,map:1024,lod:[220,800,2200],r0:15,l0:40,r1:420,l1:16e3,
fog:3e3},{name:"Tinggi",pr:1.5,shadow:!0,map:2048,lod:[260,900,2800],r0:19,l0:60,r1:560,l1:26e3,fog:3800}],J={level:1,auto:!0,fogFar:3e3,lowT:0,highT:0};
try{let t=JSON.parse(localStorage.getItem("3dmp_q")||"null");t&&(J.level=q(t.level|0,0,2),J.auto=!!t.auto)}catch{}function Nt(t,e){J.level=q(t,0,2);let n=vn[J.
level];ct.setPixelRatio(Math.min(devicePixelRatio,n.pr)),ct.setSize(innerWidth,innerHeight),nt.castShadow!==n.shadow&&(nt.castShadow=n.shadow),n.shadow&&
nt.shadow.mapSize.x!==n.map&&(nt.shadow.mapSize.set(n.map,n.map),nt.shadow.map&&(nt.shadow.map.dispose(),nt.shadow.map=null)),Dt.forEach((a,o)=>a.dist=
n.lod[o]),Z&&(Object.assign(Z,{R0:n.r0,lim0:n.l0,R1:n.r1,lim1:n.l1}),Z.update(it.position,y.fly,!0)),J.fogFar=n.fog,J.lowT=J.highT=0;try{localStorage.
setItem("3dmp_q",JSON.stringify({level:J.level,auto:J.auto}))}catch{}e&&X(`Grafis: ${n.name}${J.auto?" (otomatis)":""}${e==="auto"?" \xB7 disesuaikan den\
gan kecepatan laptop":""}`)}function xa(t){!J.auto||!yt||Ct&&!mt||(t<24&&J.level>0?++J.lowT>=3&&Nt(J.level-1,"auto"):J.lowT=0,t>55&&J.level<2?++J.highT>=
15&&Nt(J.level+1,"auto"):J.highT=0)}var en=performance.now(),Te=0,Ae=0,Se=performance.now(),Re=0,oe=0;function Jt(t){let e=ot.ShiftLeft||ot.ShiftRight;
ot.ArrowLeft&&(y.yaw+=1.8*t),ot.ArrowRight&&(y.yaw-=1.8*t),ot.ArrowUp&&(y.pitch=q(y.pitch+1.2*t,-1.5,1.5)),ot.ArrowDown&&(y.pitch=q(y.pitch-1.2*t,-1.5,
1.5));let n=0,a=0;ot.KeyW&&(a+=1),ot.KeyS&&(a-=1),ot.KeyA&&(n-=1),ot.KeyD&&(n+=1);let o=Math.hypot(n,a)||1;n/=o,a/=o;let s=Math.sin(y.yaw),i=Math.cos(
y.yaw),r=y.fly?e?120:30:e?9:4.3,l=A.dtm.bounds,[u,f]=Rt(l.minx+2,l.miny+2),[p,m]=Rt(l.maxx-2,l.maxy-2);if(y.x=q(y.x+(-s*a+i*n)*r*t,u,p),y.z=q(y.z+(-i*
a-s*n)*r*t,m,f),!y.fly&&Z){let[h,b]=Z.collide(y.x,y.z);y.x=h,y.z=b}let c=rt(y.x,y.z);y.fly?(ot.Space&&(y.y+=r*.7*t),(ot.KeyC||ot.ControlLeft)&&(y.y-=r*
.7*t),y.y=q(y.y,c+.5,c+1500),y.onGround=!1):(y.vy-=18*t,y.y+=y.vy*t,y.y<=c?(c-y.y<.6?y.y=c:y.y+=(c-y.y)*Math.min(1,t*12),y.vy=0,y.onGround=!0):y.onGround=
y.y-c<.05);let x=(n||a)&&y.onGround&&!y.fly;Jt.bob=(Jt.bob||0)+(x?t*(e?13:9):0);let g=x?Math.sin(Jt.bob)*(e?.06:.035):0;kn(g)}function kn(t=0){it.position.
set(y.x,y.y+(y.fly?0:ha)+t,y.z),it.rotation.set(y.pitch,y.yaw,0),st.userData.sky.position.copy(it.position);let e=y.fly?y.y-rt(y.x,y.z):0,n=q(70+e*1.2,
70,260),a=rt(y.x,y.z),o=n*2/2048,s=Math.round(y.x/o)*o,i=Math.round(y.z/o)*o;nt.target.position.set(s,a,i),nt.position.copy(nt.target.position).addScaledVector(
qn,450),Math.abs(nt.shadow.camera.right-n)>5&&(Object.assign(nt.shadow.camera,{left:-n,right:n,top:n,bottom:-n}),nt.shadow.camera.updateProjectionMatrix()),
st.fog.far=J.fogFar+e*6,st.fog.near=Math.min(700,J.fogFar*.25)+e*2}function Ma(){$t=pa(),R("prompt").innerHTML=ga($t),R("prompt").classList.toggle("sh\
ow",!!$t&&$t.kind==="flag"),R("cross").classList.toggle("hot",!!$t&&$t.kind==="flag"),Wt&&Wt.p&&it.position.distanceTo(Wt.p)>40&&gn();let[t,e]=Ht(y.x,
y.z),n=rt(y.x,y.z),a=se(y.x,y.z);R("coord").textContent=`E ${_(t,1)} \xB7 N ${_(e,1)}`,R("elev").textContent=`${_(n,2)} m`+(y.fly?` \xB7 tinggi terbang ${_(
y.y-n,0)} m`:""),R("slope").textContent=`${_(a)}\xB0  (${_(Math.tan(a*Math.PI/180)*100,0)}%)`,R("slopebox").classList.toggle("bad",a>ht),R("slopebox").
classList.toggle("warn",a>15&&a<=ht),R("mode").textContent=y.fly?"\u{1F681} Drone":"\u{1F6B6} Jalan";let o=Ce(t,e),s=A.batas&&A.batas.kinds.some(l=>/iup/i.
test(l)),i=o?[...o].filter(l=>!/iup/i.test(l)):[];R("where").textContent=(i.length?"Dalam "+[...new Set(i.map(ua))].sort().join(" \xB7 "):ie(t,e)?"Di \
luar batas":"Di luar data DTM")+(s&&!(o&&[...o].some(l=>/iup/i.test(l)))?" \xB7 \u26A0 luar IUP":""),wa();let r=Z&&Z.stats?` \xB7 pohon 3D ${Z.stats.near}\
, jauh ${_(Z.stats.imp,0)}`:"";R("load").textContent=(F.queue||Ft?`Memuat petak medan\u2026 (${F.queue} antre)`:`Petak termuat: ${F.active.filter(l=>l.
mesh).length} dari ${F.active.length}`)+(F.fail?` \xB7 \u26A0 ${F.fail} gagal (${F.lastErr})`:"")+(Qe()&&!Qe().mesh?" \xB7 petak di posisimu belum termua\
t":"")+r}function Tn(){let t=performance.now(),e=Math.min((t-en)/1e3,.05);en=t,A&&F.base&&(yt&&(!Ct||mt)&&!ut&&!gt?Jt(e):yt||(y.yaw+=e*.05,kn()),Te+=e,
Te>.25&&(Te=0,Vt(),Z&&Z.update(it.position,y.fly)),Z&&Z.tick(t/1e3),yt&&(Ma(),Ae+=e,Ae>.08&&(Ae=0,ya()))),Re++;let n=performance.now();n-Se>1e3&&(oe=Math.
round(Re*1e3/(n-Se)),Re=0,Se=n,xa(oe),R("tag").textContent=`3D Maker Prediction \xB7 ${sn} \xB7 ${oe} FPS \xB7 grafis ${vn[J.level].name}${J.auto?" (o\
tomatis)":""} \xB7 K ganti`),ct.render(st,it),requestAnimationFrame(Tn)}addEventListener("resize",()=>{ct.setSize(innerWidth,innerHeight),it.aspect=innerWidth/
innerHeight,it.updateProjectionMatrix()});var vt={dtm:null,ortho:null,batas:null};function Ue(t,e){vt[t]=e;let n={dtm:"fDtm",ortho:"fOrtho",batas:"fBa\
tas"}[t];R(n).classList.toggle("ok",!!e),R(n).querySelector(".nm").textContent=e?`${e.name} \xB7 ${_(e.size/1048576,1)} MB`:"",R("startBtn").disabled=
!vt.dtm}document.querySelectorAll(".fi input").forEach(t=>t.addEventListener("change",()=>{t.files[0]&&Ue(t.dataset.k,t.files[0])}));async function Ea(t){
if(/\.(geo)?json$/i.test(t.name))return"batas";if(!/\.tiff?$/i.test(t.name))return null;try{return(await He(t)).spp>=3?"ortho":"dtm"}catch{return null}}
addEventListener("dragover",t=>{t.preventDefault(),document.body.classList.add("dragover")});addEventListener("dragleave",()=>document.body.classList.
remove("dragover"));addEventListener("drop",async t=>{if(t.preventDefault(),document.body.classList.remove("dragover"),!yt)for(let e of t.dataTransfer.
files){let n=await Ea(e);n?Ue(n,e):X(`${e.name}: format tidak dikenali`,"bad")}});function St(t){R("busy").classList.add("show"),R("busyMsg").textContent=
t}function nn(){R("busy").classList.remove("show")}var an=t=>t.type==="Polygon"?[t.coordinates]:t.type==="MultiPolygon"?t.coordinates:[],va=t=>t.type===
"LineString"?[t.coordinates]:t.type==="MultiLineString"?t.coordinates:[],Tt=null;async function Yt(t,e){try{St("Membaca data\u2026");let n,a=null,o=null,
s,i="File lokal",r=[],l=[];if(t==="demo"){let b=Jn();n=b.dtm,a=b.ortho,o=ve(b.batas),s="Data contoh (dummy)",i="Data contoh"}else if(t==="local"){let b=await He(
vt.dtm);if(b.spp!==1)throw new Error("File DTM harus berisi 1 band elevasi.");if(n=Ze(b),vt.ortho){let w=await He(vt.ortho);if(w.spp<3)throw new Error(
"File ortho harus berisi band RGB.");a=Xe(w),w.epsg&&b.epsg&&w.epsg!==b.epsg&&X("Peringatan: sistem koordinat ortho berbeda dengan DTM","bad")}vt.batas&&
(o=ve(tn(JSON.parse(await vt.batas.text()),vt.batas.name))),s=(vt.dtm.name.split(/[_\s.]/)[0]||"Area").toUpperCase()}else{St(`Membaca daftar file ${e.
name} di Drive\u2026`);let b=await qe(e),w=b["00_dasar"]||[],E=w.filter(k=>/\.tiff?$/i.test(k.name)),L=E.find(k=>/dtm|dem/i.test(k.name)),H=E.find(k=>/ortho/i.
test(k.name));if(!L)throw new Error(`Folder ${e.name}/00_dasar di Drive belum berisi file DTM.`);St("Membuka DTM dari Drive\u2026"),n=Ze(await $e(await Ee(
L),L.name,+L.size)),H&&(St("Membuka foto udara dari Drive\u2026"),a=Xe(await $e(await Ee(H),H.name,+H.size))),St("Membaca batas, jamrek, jalan, IUP\u2026");
let T=[],P=ne(b["02_jamrek"]||[]),d=w.find(k=>/\.(geo)?json$/i.test(k.name));if(d){let k=tn(JSON.parse(new TextDecoder().decode(await xe(d))),d.name);
T.push(...k.features.filter($=>!(P.length&&/jamrek/i.test($.jenis))))}for(let k of P){let $=await ae(k),N=Ye(k.base);l.push(N);for(let O of $.feats){let V={
props:O.properties,period:N.label,file:k.base};for(let j of an(O.geometry))T.push({jenis:"jamrek",period:N.label,rings:j,rec:V})}}for(let k of ne(b["0\
6_pendukung"]||[]).filter($=>/jalan|road/i.test($.base))){let $=await ae(k);for(let N of $.feats)for(let O of va(N.geometry))O.length>1&&r.push({coords:O,
width:+(N.properties.LEBAR_M||N.properties.lebar_m)||7})}let v=Tt.kids.find(k=>/^00_umum$/i.test(k.name));if(v)for(let k of ne(await Ot(v.id)).filter(
$=>/iup|tambang/i.test($.base))){let $=await ae(k);for(let N of $.feats)for(let O of an(N.geometry))T.push({jenis:"IUP",rings:O})}o=T.length?ve({name:`\
Drive \xB7 ${jt}/${e.name}`,features:T}):null,s=e.name.toUpperCase(),i="Google Drive";try{localStorage.setItem("3dmp_site",e.name)}catch{}}let u=n.bounds;
A={dtm:n,ortho:a,batas:o,site:s,source:i,periods:l,cx:Math.round((u.minx+u.maxx)/2),cy:Math.round((u.miny+u.maxy)/2)},r.length&&hn(r),await Zn(St);let f=A.
cx,p=A.cy,m=o?o.features.filter(b=>/jamrek/i.test(b.jenis)):[];if(m.length){let b=m.reduce((w,E)=>(E.bb[2]-E.bb[0])*(E.bb[3]-E.bb[1])>(w.bb[2]-w.bb[0])*
(w.bb[3]-w.bb[1])?E:w);f=(b.bb[0]+b.bb[2])/2,p=(b.bb[1]+b.bb[3])/2}if(!ie(f,p)){let b=F.base,w=1e18,E=f,L=p;for(let H=0;H<b.ny;H++)for(let T=0;T<b.nx;T++)
if(b.ok[H*b.nx+T]){let P=u.minx+T*b.sx,d=u.maxy-H*b.sy,v=(P-f)**2+(d-p)**2;v<w&&(w=v,E=P,L=d)}f=E,p=L}St("Menyiapkan pohon\u2026"),Z||(Z=new Qt(st,ct,
rt),await Z.build()),Nt(J.level),A.trees=Z.plantInPolygons(m.length?m:o?o.features.filter(b=>!/buffer|koridor|iup/i.test(b.jenis)):[],Rt,4,"ilustrasi",
A.roads),fe(f,p),y.fly=!0,y.y=rt(y.x,y.z)+60,y.pitch=-.35;let c=F.base;R("siteName").textContent=A.site;let x=(b,w)=>`<div class="r"><span>${b}</span>\
<span>${w}</span></div>`,g=[...new Map(l.map(b=>[b.key,b])).values()].sort((b,w)=>b.sort-w.sort).map(b=>b.label);R("info").innerHTML=x("Sumber",i+(tt.
user&&i==="Google Drive"?` \xB7 ${at(tt.user.emailAddress)}`:""))+x("DTM",`${_(n.res,1)} m \xB7 ${n.epsg?"EPSG:"+n.epsg:"CRS ?"}`)+x("Ortho",a?`${_(a.
res,2)} m`:"tidak ada")+x("Luas berdata",`\xB1${_(c.nOk*c.cellArea/1e4,0)} ha`)+x("Elevasi",`${_(c.zmin,0)} s.d. ${_(c.zmax,0)} m`)+x("Jamrek",m.length?
`${m.length} polygon${g.length?" \xB7 "+at(g.join(", ")):""}`:"\u2014")+x("Jalan",A.roads?`${A.roads.length} ruas`:"\u2014")+x("Batas IUP",o&&o.kinds.
some(b=>/iup/i.test(b))?"ada":"\u2014")+x("Pohon",A.trees?`${_(A.trees,0)} \xB7 <span class="warn">ilustrasi</span>`:"belum ada (perlu batas/titik tan\
am)"),R("year").innerHTML=[0,1,2,3,4,5].map(b=>`<span class="${b===0?"on":""}">Th-${b}</span>`).join(""),n.epsg&&n.epsg!==32650&&X(`Sistem koordinat E\
PSG:${n.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`),St("Membangun medan 3D\u2026"),Vt();let h=performance.now();for(;performance.
now()-h<2e4;){await new Promise(w=>setTimeout(w,150)),Vt();let b=F.active.filter(w=>w.want===0);if(b.length&&b.every(w=>w.lod===0))break}nn(),yt=!0,document.
body.classList.remove("pre"),R("start").classList.remove("show"),re(),X(`Selamat datang di ${at(A.site)}. Mulai dari udara (mode drone) \xB7 tekan F untu\
k turun berjalan`),A.trees&&setTimeout(()=>X("\u{1F333} Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam"),1500)}catch(n){console.
error(n),nn(),X("Gagal membuka data: "+at(n.message),"bad")}}var at=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;",
"'":"&#39;"})[e]),An=/(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname)||location.hostname==="localhost";An?Ke():R("gMsg").textContent=
"Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.";async function on(){try{R("gBtn").
disabled=!0,R("gMsg").textContent="Menunggu login Google\u2026",await ee("");let t=await Je();R("gUser").textContent=t.emailAddress,R("gMsg").textContent=
`Mencari folder "${jt}" di Drive\u2026`,Tt=await Me(),R("gMsg").textContent="Pilih site:";let e=null;try{e=localStorage.getItem("3dmp_site")}catch{}R(
"sites").innerHTML=Tt.sites.map((n,a)=>`<button class="btn site${n.name===e?" last":""}" data-i="${a}">${at(n.name)}</button>`).join(""),R("sites").querySelectorAll(
"button").forEach(n=>n.onclick=()=>Yt("drive",Tt.sites[+n.dataset.i])),R("gBtn").textContent="Ganti akun",R("gBtn").disabled=!1}catch(t){R("gBtn").disabled=
!1,R("gMsg").textContent="Gagal: "+t.message}}R("gBtn").onclick=()=>{if(!An){X("Buka https://3d-maker-prediction.vercel.app untuk login Google","bad");
return}Tt?(Tt=null,R("sites").innerHTML="",ee("select_account").then(on).catch(t=>R("gMsg").textContent="Gagal: "+t.message)):on()};tt.onExpired=()=>{
R("relogin").classList.add("show")};R("reloginBtn").onclick=async()=>{try{await ee(""),R("relogin").classList.remove("show"),F.active.forEach(t=>{t.failAt=
0}),X("Login diperbarui","ok")}catch(t){X("Gagal login: "+at(t.message),"bad")}};R("startBtn").onclick=()=>Yt("local");R("demoBtn").onclick=()=>Yt("de\
mo");it.position.set(0,200,400);it.lookAt(0,0,0);Tn();window.__app={driveTest:async()=>(tt.token="test",tt.exp=Date.now()+3e6,tt.headers.Authorization=
"Bearer test",Tt=await Me(),Tt.sites.map(t=>t.name)),openDrive:t=>Yt("drive",Tt.sites[t]),prepRoads:hn,get forest(){return Z},keys:ot,get state(){return{
started:yt,paused:Ct,dragLook:mt,mapOpen:ut,reportOpen:gt}},player:y,W:F,get D(){return A},step:Jt,updateTiles:Vt,hAt:rt,slopeAt:se,teleport:fe,placeFlag:pn,
toggleMap:Bt,toggleReport:le,interact:Ie,get fps(){return oe},openData:Yt,setPicked:Ue,scene:st,camera:it,renderer:ct};
