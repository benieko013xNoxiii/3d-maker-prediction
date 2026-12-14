import*as x from"three";import{fromBlob as kn}from"geotiff";import*as D from"three";import{Tree as rn,TreePreset as cn}from"@dgreenheck/ez-tree";var wt=[{key:"payung",label:"Tajuk payung",base:"Ash Medium",w:.3,
mod:t=>{t.leaves.type="ash",t.branch.angle[1]=68,t.branch.angle[2]=70,t.branch.start[1]=.38,t.leaves.count=8,t.leaves.size*=1.35}},{key:"bulat",label:"\
Tajuk bulat",base:"Oak Medium",w:.25,mod:t=>{t.leaves.count=8,t.leaves.size*=1.3,t.leaves.tint=14215376}},{key:"lonjong",label:"Tajuk lonjong",base:"A\
spen Medium",w:.18,mod:t=>{t.leaves.type="ash",t.bark.type="oak",t.bark.tint=12101776,t.leaves.count=12,t.leaves.size*=1.5,t.leaves.tint=16777215}},{key:"\
kerucut",label:"Tajuk kerucut",base:"Pine Medium",w:.09,mod:t=>{t.leaves.count=12,t.branch.children[0]=38,t.leaves.size*=1.3}},{key:"semak",label:"Sem\
ak / bibit",base:"Bush 1",w:.18,mod:t=>{t.leaves.count=6,t.leaves.size*=1.25}}];function ln(t){t.leaves.size*=Math.sqrt(t.leaves.count/Math.max(4,Math.
round(t.leaves.count*.55))),t.leaves.count=Math.max(4,Math.round(t.leaves.count*.55));let e=t.branch.levels;e>=3&&t.branch.children[String(e-1)]>3&&(t.
branch.children[String(e-1)]=3);for(let o in t.branch.sections)t.branch.sections[o]=Math.max(2,Math.round(t.branch.sections[o]*.45));for(let o in t.branch.
segments)t.branch.segments[o]=Math.max(3,Math.round(t.branch.segments[o]*.6))}function Tt(t){let e=Math.imul(t^2654435769,2246822507);return e^=e>>>13,
e=Math.imul(e,3266489909),e^=e>>>16,(e>>>0)/4294967296}var It=class{constructor(e,o,n){this.scene=e,this.renderer=o,this.hAt=n,this.models=[],this.ready=
!1,this.visible=!0,this.n=0,this.data=null,this.label="",this.near=[],this.imp=null,this.R0=19,this.R1=560,this.CAP0=60,this.CAP1=26e3,this.last=new D.Vector3(
1e9,0,0)}async build(){for(let e of wt){let o=JSON.parse(JSON.stringify(cn[e.base]));e.mod(o),ln(o);let n=new rn;n.loadFromJson(o);let a=new D.Box3().
setFromObject(n),s=a.max.y-a.min.y,r=Math.max(a.max.x-a.min.x,a.max.z-a.min.z),i=(a.max.x+a.min.x)/2,c=(a.max.z+a.min.z)/2;for(let w of[n.branchesMesh,
n.leavesMesh])w.geometry.translate(-i,-a.min.y,-c),w.geometry.scale(1/s,1/s,1/s),w.geometry.computeBoundingSphere();let d=n.branchesMesh.material,f=n.
leavesMesh.material,u=new D.MeshLambertMaterial({map:d.map,color:d.color}),p=new D.MeshLambertMaterial({map:f.map,color:f.color,alphaTest:.5,side:D.DoubleSide}),
l=(n.branchesMesh.geometry.index.count+n.leavesMesh.geometry.index.count)/3;this.models.push({arch:e,tree:n,aspect:r/s,tris:l,bGeo:n.branchesMesh.geometry,
bMat:u,lGeo:n.leavesMesh.geometry,lMat:p})}await this.waitTextures(),this.makeImpostors();for(let e of this.models){let o=new D.InstancedMesh(e.bGeo,e.
bMat,this.CAP0),n=new D.InstancedMesh(e.lGeo,e.lMat,this.CAP0);for(let a of[o,n])a.count=0,a.castShadow=!0,a.receiveShadow=!0,a.frustumCulled=!1,this.
scene.add(a);this.near.push({b:o,l:n})}this.ready=!0}async waitTextures(){let e=[];for(let n of this.models)for(let a of[n.bMat,n.lMat])for(let s of["\
map","normalMap","aoMap"])a[s]&&e.push(a[s]);let o=performance.now();for(;performance.now()-o<8e3&&!e.every(n=>n.image&&(n.image.complete===void 0||n.
image.complete)&&(n.image.width||n.image.naturalWidth));)await new Promise(n=>setTimeout(n,50))}makeImpostors(){let e=this.models.length,o=256,n=new D.WebGLRenderTarget(
o*e,o,{samples:4});n.texture.generateMipmaps=!0,n.texture.minFilter=D.LinearMipmapLinearFilter;let a=new D.Scene;a.add(new D.HemisphereLight("#f2f7ff",
"#6a7552",2.6));let s=new D.DirectionalLight("#fff4e0",2.4);s.position.set(.4,1,1.2),a.add(s);let r=this.renderer,i=r.getClearColor(new D.Color),c=r.getClearAlpha(),
d=r.toneMapping;r.setRenderTarget(n),r.setClearColor(0,0),r.clear(),this.models.forEach((m,g)=>{let M=new D.Group;M.add(new D.Mesh(m.bGeo,m.bMat),new D.Mesh(
m.lGeo,m.lMat)),a.add(M);let R=Math.max(.5,m.aspect/2)*1.04,z=new D.OrthographicCamera(-R,R,1.02,-.02,-10,10);z.position.set(0,0,3),z.lookAt(0,0,0),m.
impW=R*2,m.impH=1.04,r.setViewport(g*o,0,o,o),r.setScissor(g*o,0,o,o),r.setScissorTest(!0),r.render(a,z),a.remove(M)}),r.setScissorTest(!1),r.setRenderTarget(
null),r.setClearColor(i,c),r.toneMapping=d,r.setViewport(0,0,r.domElement.width/r.getPixelRatio(),r.domElement.height/r.getPixelRatio());let f=new D.PlaneGeometry(
1,1);f.translate(0,.5,0);let u=f.clone();u.rotateY(Math.PI/2);let p=dn([f,u]),l=new D.InstancedBufferAttribute(new Float32Array(this.CAP1),1);p.setAttribute(
"aArch",l);let w=new D.MeshLambertMaterial({map:n.texture,alphaTest:.42,side:D.DoubleSide,color:new D.Color(1.55,1.6,1.5)});w.onBeforeCompile=m=>{m.vertexShader=
`attribute float aArch;
`+m.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
 vMapUv.x = (vMapUv.x + aArch) / ${e}.0;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);")};let y=new D.InstancedMesh(
p,w,this.CAP1);y.count=0,y.frustumCulled=!1,y.castShadow=!0,y.receiveShadow=!1,y.customDepthMaterial=new D.MeshDepthMaterial({depthPacking:D.RGBADepthPacking,
map:n.texture,alphaTest:.42}),y.customDepthMaterial.onBeforeCompile=w.onBeforeCompile,this.scene.add(y),this.imp=y,this.impArch=l,this.atlas=n}plantInPolygons(e,o,n=4,a="\
ilustrasi",s=null){if(!e.length)return this.n=0,0;let r=1e18,i=1e18,c=-1e18,d=-1e18;for(let v of e)for(let j of v.rings)for(let[L,G]of j)L<r&&(r=L),G<
i&&(i=G),L>c&&(c=L),G>d&&(d=G);let f=Math.ceil((c-r)/n),u=Math.ceil((d-i)/n),p=document.createElement("canvas");p.width=f,p.height=u;let l=p.getContext(
"2d");l.fillStyle="#fff";for(let v of e){l.beginPath();for(let j of v.rings)j.forEach(([L,G],Z)=>{let V=(L-r)/n,st=(d-G)/n;Z?l.lineTo(V,st):l.moveTo(V,
st)});l.fill("evenodd")}if(s){l.globalCompositeOperation="destination-out",l.lineCap="round",l.lineJoin="round";for(let v of s){l.lineWidth=(v.w+4)/n,
l.beginPath();for(let j=0;j<v.P.length;j+=2){let L=(v.P[j]-r)/n,G=(d-v.P[j+1])/n;j?l.lineTo(L,G):l.moveTo(L,G)}l.stroke()}l.globalCompositeOperation="\
source-over"}let w=l.getImageData(0,0,f,u).data,y=0;for(let v=3;v<w.length;v+=4)w[v]>127&&y++;let m=new Float32Array(y*6),g=wt.reduce((v,j)=>v+j.w,0),
M=0,R=0;for(let v=0;v<u;v++)for(let j=0;j<f;j++,R++){if(w[R*4+3]<=127)continue;let L=Tt(R*7+1),G=Tt(R*7+2),Z=Tt(R*7+3),V=Tt(R*7+4),st=Tt(R*7+5),qt=r+(j+
.5+(L-.5)*.35)*n,Jt=d-(v+.5+(G-.5)*.35)*n,[kt,vt]=o(qt,Jt),rt=0,ke=Z*g;for(;rt<wt.length-1&&ke>wt[rt].w;)ke-=wt[rt].w,rt++;let sn=wt[rt].key==="semak"?
.8+V*2.2:2+Math.pow(V,1.6)*11;m[M++]=kt,m[M++]=vt,m[M++]=sn,m[M++]=rt,m[M++]=st*Math.PI*2,m[M++]=L}this.data=m,this.n=y,this.label=a,this.spacing=n;let z=64,
S=1e18,T=1e18,A=-1e18,h=-1e18;for(let v=0;v<y;v++){let j=m[v*6],L=m[v*6+1];j<S&&(S=j),L<T&&(T=L),j>A&&(A=j),L>h&&(h=L)}let E=Math.floor((A-S)/z)+1,k=Math.
floor((h-T)/z)+1,P=new Uint32Array(E*k+1),B=new Uint32Array(y);for(let v=0;v<y;v++){let j=Math.floor((m[v*6+1]-T)/z)*E+Math.floor((m[v*6]-S)/z);B[v]=j,
P[j+1]++}for(let v=0;v<E*k;v++)P[v+1]+=P[v];let C=new Uint32Array(y),I=P.slice(0,E*k);for(let v=0;v<y;v++)C[I[B[v]]++]=v;return this.bins={B:z,bx0:S,bz0:T,
nbx:E,nbz:k,start:P,idx:C},this.last.set(1e9,0,0),y}setVisible(e){if(this.visible=e,!!this.ready){this.imp.visible=e;for(let o of this.near)o.b.visible=
e,o.l.visible=e}}update(e,o,n=!1){if(!this.ready||!this.n||!this.visible||!n&&e.distanceToSquared(this.last)<4)return;this.last.copy(e);let a=this.data,
s=this.bins,r=this.hAt,i=Math.max(0,e.y-r(e.x,e.z)),c=o?Math.max(0,this.R0-i*.6):this.R0,d=this.R1+i*1.5,f=new D.Matrix4,u=new D.Quaternion,p=new D.Vector3,
l=new D.Vector3,w=new D.Vector3(0,1,0),y=this.near.map(()=>0),m=0,g=Math.max(0,Math.floor((e.x-d-s.bx0)/s.B)),M=Math.min(s.nbx-1,Math.floor((e.x+d-s.bx0)/
s.B)),R=Math.max(0,Math.floor((e.z-d-s.bz0)/s.B)),z=Math.min(s.nbz-1,Math.floor((e.z+d-s.bz0)/s.B)),S=d*.45;for(let T=R;T<=z;T++)for(let A=g;A<=M;A++){
let h=T*s.nbx+A;for(let E=s.start[h];E<s.start[h+1];E++){let k=s.idx[E],P=k*6,B=a[P],C=a[P+1],I=B-e.x,v=C-e.z,j=Math.sqrt(I*I+v*v);if(j>d||j>S&&a[P+5]<
(j-S)/(d-S)*.7)continue;let L=a[P+2],G=a[P+3]|0,Z=r(B,C)-.05;if(u.setFromAxisAngle(w,a[P+4]),p.set(B,Z,C),j<c&&y[G]<this.CAP0){l.set(L,L,L),f.compose(
p,u,l);let V=this.near[G];V.b.setMatrixAt(y[G],f),V.l.setMatrixAt(y[G],f),y[G]++}else if(m<this.CAP1){let V=this.models[G];l.set(L*V.impW,L*V.impH,L*V.
impW),f.compose(p,u,l),this.imp.setMatrixAt(m,f),this.impArch.array[m]=G,m++}}}this.near.forEach((T,A)=>{T.b.count=T.l.count=y[A],T.b.instanceMatrix.needsUpdate=
T.l.instanceMatrix.needsUpdate=!0}),this.imp.count=m,this.imp.instanceMatrix.needsUpdate=!0,this.impArch.needsUpdate=!0,this.stats={near:y.reduce((T,A)=>T+
A,0),imp:m}}tick(){}collide(e,o){if(!this.n||!this.visible)return[e,o];let n=this.bins,a=this.data,s=Math.floor((e-n.bx0)/n.B),r=Math.floor((o-n.bz0)/
n.B);for(let i=r-1;i<=r+1;i++)for(let c=s-1;c<=s+1;c++){if(c<0||i<0||c>=n.nbx||i>=n.nbz)continue;let d=i*n.nbx+c;for(let f=n.start[d];f<n.start[d+1];f++){
let u=n.idx[f]*6;if(a[u+2]<2.5)continue;let p=.25+a[u+2]*.02,l=e-a[u],w=o-a[u+1],y=Math.hypot(l,w);y<p&&y>1e-4&&(e=a[u]+l/y*p,o=a[u+1]+w/y*p)}}return[
e,o]}};function dn(t){let e=[],o=[],n=[],a=[],s=0;for(let i of t){let c=i.attributes.position,d=i.attributes.normal,f=i.attributes.uv;for(let u=0;u<c.
count;u++)e.push(c.getX(u),c.getY(u),c.getZ(u)),o.push(d.getX(u),d.getY(u),d.getZ(u)),n.push(f.getX(u),f.getY(u));for(let u=0;u<i.index.count;u++)a.push(
i.index.getX(u)+s);s+=c.count}let r=new D.BufferGeometry;return r.setAttribute("position",new D.Float32BufferAttribute(e,3)),r.setAttribute("normal",new D.Float32BufferAttribute(
o,3)),r.setAttribute("uv",new D.Float32BufferAttribute(n,2)),r.setIndex(a),r}import{fromCustomClient as fn,BaseClient as un,BaseResponse as hn}from"geotiff";import{parseShp as mn,parseDbf as pn}from"shpjs";import gn from"proj4";
var bn="832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com",Mt="3D Maker Prediction",yn="https://www.googleapis.com/auth/drive.r\
eadonly",Zt="https://www.googleapis.com/drive/v3",Gt="application/vnd.google-apps.folder",wn="+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs",U={token:null,
exp:0,headers:{},client:null,user:null,onExpired:null};function Te(){return new Promise((t,e)=>{if(window.google&&google.accounts&&google.accounts.oauth2)
return t();let o=document.createElement("script");o.src="https://accounts.google.com/gsi/client",o.async=!0,o.onload=()=>t(),o.onerror=()=>e(new Error(
"Layanan login Google tidak bisa dimuat (cek internet)")),document.head.appendChild(o)})}async function Re(){try{await Te()}catch{}}function Ot(t=""){
return new Promise(async(e,o)=>{try{await Te()}catch(n){return o(n)}U.client||(U.client=google.accounts.oauth2.initTokenClient({client_id:bn,scope:yn,
callback:()=>{}})),U.client.callback=n=>{if(n.error)return o(new Error(n.error_description||n.error));U.token=n.access_token,U.exp=Date.now()+(Number(
n.expires_in||3600)-60)*1e3,U.headers.Authorization="Bearer "+n.access_token,e(n)},U.client.error_callback=n=>o(new Error(n&&n.type==="popup_closed"?"\
Jendela login ditutup":n&&(n.message||n.type)||"Login gagal")),U.client.requestAccessToken({prompt:t})})}function Qt(){U.onExpired&&U.onExpired()}async function Se(t,e={}){let o=new URL(Zt+t);for(let[a,s]of Object.entries(e))s!=null&&o.searchParams.set(a,
s);let n=await fetch(o,{headers:U.headers});if(n.status===401)throw Qt(),new Error("Sesi login habis");if(!n.ok){let a=n.status+"";try{a=(await n.json()).
error.message}catch{}throw new Error("Drive: "+a)}return n.json()}async function Ae(){let t=await Se("/about",{fields:"user(displayName,emailAddress)"});
return U.user=t.user,t.user}async function He(t){let e=[],o;do{let n=await Se("/files",{q:t,pageToken:o,pageSize:1e3,supportsAllDrives:!0,includeItemsFromAllDrives:!0,
fields:"nextPageToken,files(id,name,mimeType,size,modifiedTime)"});e.push(...n.files),o=n.nextPageToken}while(o);return e}var Rt=t=>He(`'${t}' in pare\
nts and trashed=false`);async function te(t){let e=await fetch(`${Zt}/files/${t.id}?alt=media&supportsAllDrives=true`,{headers:U.headers});if(e.status===
401)throw Qt(),new Error("Sesi login habis");if(!e.ok)throw new Error(`Gagal mengunduh ${t.name} (${e.status})`);return e.arrayBuffer()}var Mn=/^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
async function ee(){let t=await He(`name='${Mt}' and mimeType='${Gt}' and trashed=false`);if(!t.length)throw new Error(`Folder "${Mt}" tidak ditemukan\
 di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);let e=null;for(let o of t){let n=await Rt(o.id),a=n.filter(s=>s.mimeType===Gt&&Mn.
test(s.name));a.length&&(!e||a.length>e.sites.length)&&(e={root:o,kids:n,sites:a})}if(!e)throw new Error(`Folder "${Mt}" ditemukan, tapi tidak berisi \
folder site (BMO1, BMO2, GMO, LMO, SMO).`);return e.sites.sort((o,n)=>o.name.localeCompare(n.name)),e}async function Pe(t){let e=(await Rt(t.id)).filter(
n=>n.mimeType===Gt),o={};return await Promise.all(e.map(async n=>{o[n.name]=(await Rt(n.id)).filter(a=>a.mimeType!==Gt)})),o}var Yt=class extends hn{constructor(e,o){
super(),this.r=e,this.cr=o}get status(){return this.r.status}getHeader(e){let o=e.toLowerCase(),n=this.r.headers.get(o);return o==="content-range"?n||
this.cr:o==="content-type"?n||"application/octet-stream":n||void 0}async getData(){return this.r.arrayBuffer()}},Xt=class extends un{constructor(e){super(
`${Zt}/files/${e.id}?alt=media&supportsAllDrives=true`),this.size=Number(e.size||0)}async request({headers:e={},signal:o}={}){let n=await fetch(this.url,
{headers:{...e,...U.headers},signal:o});n.status===401&&Qt();let a,s=/bytes=(\d+)-(\d+)/.exec(e.Range||e.range||"");return s&&n.status===206&&this.size&&
(a=`bytes ${s[1]}-${Math.min(+s[2],this.size-1)}/${this.size}`),new Yt(n,a)}};function ne(t){return fn(new Xt(t),{blockSize:128*1024,cacheSize:300})}function Nt(t){
let e={};for(let o of t){let n=/^(.*)\.(shp|dbf|prj|cpg)$/i.exec(o.name);n&&((e[n[1]]=e[n[1]]||{})[n[2].toLowerCase()]=o)}return Object.entries(e).filter(
([,o])=>o.shp).map(([o,n])=>({base:o,...n}))}function xn(t){if(!t)return null;let e=t.toUpperCase();if(e.includes("PROJCS")&&/UTM[_ ]ZONE[_ ]50N|ZONE 50N/.
test(e))return null;try{let o=gn(t,wn);return n=>o.forward(n)}catch{return null}}function ve(t,e){let o=n=>typeof n[0]=="number"?e(n):n.map(o);return{
...t,coordinates:o(t.coordinates)}}var En=t=>{let e=!0,o=n=>{typeof n[0]=="number"?Math.abs(n[0])<1e8&&Math.abs(n[1])<1e8||(e=!1):n.forEach(o)};return o(
t.coordinates),e};async function Ft(t,e=te){let[o,n,a,s]=await Promise.all([t.shp,t.dbf,t.prj,t.cpg].map(u=>u?e(u):null)),r=a?new TextDecoder().decode(
a):null,i=mn(o),c=n?pn(n,s?new TextDecoder().decode(s):void 0):[],d=xn(r),f=[];return i.forEach((u,p)=>{if(!u||!u.coordinates)return;let l={type:u.type,
coordinates:u.coordinates};l=ve(l,w=>[w[0],w[1]]),d&&(l=ve(l,d)),En(l)&&f.push({geometry:l,properties:c[p]||{}})}),{name:t.base,feats:f,crsNote:r?d?"d\
iubah ke UTM 50N":"UTM 50N":"tanpa .prj (dianggap UTM 50N)"}}function $e(t){let e=/^(\d{4})_(\d{4})/.exec(t);if(e)return{key:e[1]+"-"+e[2],label:`${e[1]}\
\u2013${e[2]}`,sort:+e[2]*100+12};if(e=/^(\d{2})(\d{2})[_\s-]/.exec(t),e&&+e[2]>=1&&+e[2]<=12){let o=2e3+ +e[1];return{key:e[1]+e[2],label:`${["Jan","\
Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][+e[2]-1]} ${o}`,sort:o*100+ +e[2]}}return{key:t,label:t,sort:0}}var Oe="v03",H=t=>document.getElementById(t),F=(t,e,o)=>Math.max(e,Math.min(o,t)),O=(t,e=1)=>Number(t).toLocaleString("id-ID",{minimumFractionDigits:e,
maximumFractionDigits:e}),nt=[62,74,60],et=25;async function de(t){return fe(await kn(t),t.name,t.size)}async function fe(t,e,o){let n=await t.getImageCount(),
a=[];for(let m=0;m<n;m++)a.push(await t.getImage(m));let s=a[0],r=(m,g)=>{try{return m.fileDirectory.getValue(g)}catch{return}},[i,c]=s.getOrigin(),[d,
f]=s.getResolution(),u=s.getWidth(),p=s.getHeight(),l={minx:i,maxy:c,maxx:i+u*d,miny:c+p*f},w=a.filter(m=>!((r(m,"NewSubfileType")||0)&4)).map(m=>({im:m,
w:m.getWidth(),h:m.getHeight(),res:d*u/m.getWidth()})).sort((m,g)=>m.res-g.res),y=s.getGeoKeys()||{};return{name:e,size:o,bounds:l,res:d,W:u,H:p,levels:w,
spp:s.getSamplesPerPixel(),nodata:s.getGDALNoData(),epsg:y.ProjectedCSTypeGeoKey||y.GeographicTypeGeoKey||null}}function Ne(t,e){let o=t.levels[0];for(let n of t.
levels)n.res<=e*1.01&&(o=n);return o}function Fe(t,e,o,n,a,s,r){let i=t.bounds,c=Math.floor((o-i.minx)/e.res)-r,d=Math.ceil((a-i.minx)/e.res)+r,f=Math.
floor((i.maxy-s)/e.res)-r,u=Math.ceil((i.maxy-n)/e.res)+r;return{c0:c,r0:f,c1:d,r1:u,cc0:F(c,0,e.w),cr0:F(f,0,e.h),cc1:F(d,0,e.w),cr1:F(u,0,e.h)}}function De(t){
return{...t,kind:"file",async heights(e,o,n,a,s,r){let i=(n-e)/(s-1),c=(a-o)/(r-1),d=Ne(t,Math.min(i,c)),f=Fe(t,d,e,o,n,a,2),u=new Float32Array(s*r),p=new Uint8Array(
s*r);if(f.cc1<=f.cc0||f.cr1<=f.cr0)return{h:u,ok:p};let l=await d.im.readRasters({window:[f.cc0,f.cr0,f.cc1,f.cr1],interleave:!0,samples:[0]}),w=f.cc1-
f.cc0,y=f.cr1-f.cr0,m=t.nodata,g=M=>M===m||M!==M||M<-1e3||M>9e3;for(let M=0;M<r;M++){let R=a-M*c,z=(t.bounds.maxy-R)/d.res-.5-f.cr0;for(let S=0;S<s;S++){
let T=e+S*i,A=(T-t.bounds.minx)/d.res-.5-f.cc0,h=F(Math.floor(A),0,w-2),E=F(Math.floor(z),0,y-2),k=F(A-h,0,1),P=F(z-E,0,1),B=E*w+h,C=l[B],I=l[B+1],v=l[B+
w],j=l[B+w+1],L=M*s+S;if(!(A<-.5||z<-.5||A>w-.5||z>y-.5))if(!g(C)&&!g(I)&&!g(v)&&!g(j))u[L]=(C*(1-k)+I*k)*(1-P)+(v*(1-k)+j*k)*P,p[L]=1;else{let G=[[C,
(1-k)*(1-P)],[I,k*(1-P)],[v,(1-k)*P],[j,k*P]].filter(Z=>!g(Z[0])).sort((Z,V)=>V[1]-Z[1]);G.length&&G[0][1]>.2&&(u[L]=G[0][0],p[L]=1)}}}return{h:u,ok:p}}}}
function Le(t){return{...t,kind:"file",async image(e,o,n,a,s,r){let i=Ne(t,Math.min((n-e)/s,(a-o)/r)),c=Fe(t,i,e,o,n,a,1),d=document.createElement("ca\
nvas");d.width=s,d.height=r;let f=d.getContext("2d");if(f.fillStyle=`rgb(${nt})`,f.fillRect(0,0,s,r),c.cc1<=c.cc0||c.cr1<=c.cr0)return d;let u=await i.
im.readRGB({window:[c.cc0,c.cr0,c.cc1,c.cr1],interleave:!0}),p=c.cc1-c.cc0,l=c.cr1-c.cr0,w=document.createElement("canvas");w.width=p,w.height=l;let y=w.
getContext("2d"),m=y.createImageData(p,l),g=m.data;for(let T=0,A=0;T<p*l;T++,A+=3){let h=u[A],E=u[A+1],k=u[A+2];h+E+k<14?(g[T*4]=nt[0],g[T*4+1]=nt[1],
g[T*4+2]=nt[2]):(g[T*4]=h,g[T*4+1]=E,g[T*4+2]=k),g[T*4+3]=255}y.putImageData(m,0,0);let M=(e-t.bounds.minx)/i.res-c.cc0,R=(t.bounds.maxy-a)/i.res-c.cr0,
z=(n-e)/i.res,S=(a-o)/i.res;return f.imageSmoothingQuality="high",f.drawImage(w,M,R,z,S,0,0,s,r),d}}}function ft(t,e){let o=t*374761393+e*668265263|0;
return o=(o^o>>>13)*1274126177,((o^o>>>16)>>>0)/4294967296}function _e(t,e){let o=Math.floor(t),n=Math.floor(e),a=t-o,s=e-n,r=a*a*(3-2*a),i=s*s*(3-2*s);
return(ft(o,n)*(1-r)+ft(o+1,n)*r)*(1-i)+(ft(o,n+1)*(1-r)+ft(o+1,n+1)*r)*i}function St(t,e,o=4){let n=0,a=.5,s=1;for(let r=0;r<o;r++)n+=a*_e(t*s,e*s),s*=
2.03,a*=.5;return n}function vn(){let n=[];for(let p=0;p<16;p++)n.push([500300+ft(p,1)*2600,100300+ft(p,2)*2600,160+ft(p,3)*260]);let a=(p,l,w=200)=>n.
some(([y,m,g])=>Math.hypot(p-y,l-m)<g+w),s=(p,l)=>a(p,l,0),r=[501700,101500],i=(p,l)=>{let w=(p-5e5)/1100,y=(l-1e5)/1100,m=150*St(w,y)+55*Math.pow(1-Math.
abs(St(w*2.1+3,y*2.1,3)*2-1),2)+8*St((p-5e5)/120,(l-1e5)/120,3),g=Math.hypot(p-r[0],l-r[1]);if(g<520){let M=Math.pow(1-g/520,1.1)*85;m-=M;let R=Math.floor(
m/8)*8;m=R+(m-R)*.12}return m},c={kind:"demo",name:"DUMMY_DTM (prosedural)",bounds:{minx:5e5,miny:1e5,maxx:503200,maxy:103200},res:1,epsg:32650,nodata:-9999,
spp:1,async heights(p,l,w,y,m,g){let M=new Float32Array(m*g),R=new Uint8Array(m*g),z=(w-p)/(m-1),S=(y-l)/(g-1);for(let T=0;T<g;T++)for(let A=0;A<m;A++){
let h=p+A*z,E=y-T*S;a(h,E)&&(M[T*m+A]=i(h,E),R[T*m+A]=1)}return{h:M,ok:R}}},d={kind:"demo",name:"DUMMY_Ortho (prosedural)",bounds:c.bounds,res:.5,spp:3,
async image(p,l,w,y,m,g){let M=document.createElement("canvas");M.width=m,M.height=g;let R=M.getContext("2d"),z=R.createImageData(m,g),S=z.data,T=(w-p)/
m,A=(y-l)/g;for(let h=0;h<g;h++)for(let E=0;E<m;E++){let k=p+(E+.5)*T,P=y-(h+.5)*A,B=(h*m+E)*4;if(!a(k,P)){S[B]=nt[0],S[B+1]=nt[1],S[B+2]=nt[2],S[B+3]=
255;continue}let C=St(k/60,P/60,3),I=_e(k/1.5,P/1.5),v=F((St(k/400+7,P/400)-.5)*5+(Math.hypot(k-r[0],P-r[1])<560?1:0),0,1),j=[38+45*C+18*I,78+55*C+20*
I,34+22*C+10*I],L=[150+40*I,128+34*I,102+28*I];for(let G=0;G<3;G++)S[B+G]=j[G]*(1-v)+L[G]*v;S[B+3]=255}return R.putImageData(z,0,0),M}},f=(p,l,w)=>{let y=[];
for(let m=0;m<=48;m++)y.push([p+w*Math.cos(m/48*2*Math.PI),l+w*Math.sin(m/48*2*Math.PI)]);return y},u={name:"DUMMY_batas",features:[...n.map(([p,l,w])=>({
jenis:"jamrek",rings:[f(p,l,w)]}))]};return{dtm:c,ortho:d,batas:u,jam:s}}var tt=new x.WebGLRenderer({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});
tt.setPixelRatio(Math.min(devicePixelRatio,1.5));tt.setSize(innerWidth,innerHeight);tt.toneMapping=x.ACESFilmicToneMapping;tt.toneMappingExposure=1;tt.
shadowMap.enabled=!0;tt.shadowMap.type=x.PCFSoftShadowMap;document.body.prepend(tt.domElement);var J=new x.Scene,be=new x.Color("#c9dbe3");J.fog=new x.Fog(
be,700,3800);J.background=be;var X=new x.PerspectiveCamera(65,innerWidth/innerHeight,.1,12e3);X.rotation.order="YXZ";var Ue=tt.capabilities.getMaxAnisotropy(),
Tn=(()=>{let e=document.createElement("canvas");e.width=e.height=512;let o=e.getContext("2d"),n=o.createImageData(512,512),a=(r,i,c)=>{let d=Math.floor(
r),f=Math.floor(i),u=r-d,p=i-f,l=u*u*(3-2*u),w=p*p*(3-2*p),y=(m,g)=>ft((m%c+c)%c,(g%c+c)%c);return(y(d,f)*(1-l)+y(d+1,f)*l)*(1-w)+(y(d,f+1)*(1-l)+y(d+
1,f+1)*l)*w};for(let r=0;r<512;r++)for(let i=0;i<512;i++){let c=0,d=.5,f=8;for(let w=0;w<5;w++)c+=d*a(i/512*f,r/512*f,f),f*=2,d*=.5;let u=ft(i,r)*.25,
p=F(.35+c*.55+u,0,1)*255,l=(r*512+i)*4;n.data[l]=p,n.data[l+1]=p,n.data[l+2]=p,n.data[l+3]=255}o.putImageData(n,0,0);let s=new x.CanvasTexture(e);return s.
wrapS=s.wrapT=x.RepeatWrapping,s.anisotropy=8,s})();function ue(t){return t.onBeforeCompile=e=>{e.uniforms.detailMap={value:Tn},e.vertexShader=`varyin\
g vec3 vWPos;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform sampler2D detailMap; varying vec3 vWPos;
`+e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`)},t}{let t=new x.SphereGeometry(9e3,32,16),e=new x.ShaderMaterial({side:x.BackSide,
depthWrite:!1,fog:!1,uniforms:{top:{value:new x.Color("#4f8fcc")},hor:{value:be},sun:{value:new x.Vector3(.45,.62,.35).normalize()}},vertexShader:"var\
ying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 top; unifo\
rm vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); f\
loat s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}"}),o=new x.Mesh(t,e);o.
renderOrder=-1,J.add(o),J.userData.sky=o}J.add(new x.HemisphereLight("#eaf4ff","#5c5240",1.3));var Q=new x.DirectionalLight("#fff1d6",2.1);Q.castShadow=
!0;Q.shadow.mapSize.set(2048,2048);Q.shadow.bias=-4e-4;Q.shadow.normalBias=.6;Object.assign(Q.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,
far:900});var Rn=new x.Vector3(.45,.62,.35).normalize();J.add(Q,Q.target);var $=null,K=null,_={base:null,tiles:new Map,active:[],queue:0,loaded:0},gt=(t,e)=>[
t-$.cx,$.cy-e],Et=(t,e)=>[t+$.cx,$.cy-e],N=256,Ht=[{dist:260,seg:128,tex:512},{dist:900,seg:64,tex:256},{dist:2800,seg:32,tex:128}];function Sn(t,e,o,n){
let a=Float32Array.from(t),s=Uint8Array.from(e),r=0;for(let i=0;i<e.length;i++)r|=e[i];if(!r)return a;for(let i=0;i<400;i++){let c=0,d=Float32Array.from(
a),f=Uint8Array.from(s);for(let u=0;u<n;u++)for(let p=0;p<o;p++){let l=u*o+p;if(s[l])continue;let w=0,y=0;p>0&&s[l-1]&&(w+=a[l-1],y++),p<o-1&&s[l+1]&&
(w+=a[l+1],y++),u>0&&s[l-o]&&(w+=a[l-o],y++),u<n-1&&s[l+o]&&(w+=a[l+o],y++),y&&(d[l]=w/y,f[l]=1,c++)}if(a.set(d),s.set(f),!c)break}return a}async function An(t){
let e=$.dtm.bounds,o=e.maxx-e.minx,n=e.maxy-e.miny,a=Math.max(8,Math.max(o,n)/420),s=Math.ceil(o/a)+1,r=Math.ceil(n/a)+1;t("Membaca DTM ringkas\u2026");
let{h:i,ok:c}=await $.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,s,r),d=1e9,f=-1e9,u=0;for(let C=0;C<i.length;C++)c[C]&&(u++,i[C]<d&&(d=i[C]),i[C]>f&&(f=
i[C]));if(!u)throw new Error("DTM tidak berisi nilai elevasi yang valid.");let p=Sn(i,c,s,r),l=o/(s-1),w=n/(r-1);t("Membaca foto udara ringkas\u2026");
let y=2048,m=o>=n?y:Math.round(y*o/n),g=o>=n?Math.round(y*n/o):y,M;$.ortho?M=await $.ortho.image(e.minx,e.miny,e.maxx,e.maxy,m,g):M=Hn(p,c,s,r,d,f,m,g);
let R=new Float32Array(s*r*3),z=new Float32Array(s*r*2);for(let C=0;C<r;C++)for(let I=0;I<s;I++){let v=C*s+I,[j,L]=gt(e.minx+I*l,e.maxy-C*w);R[v*3]=j,
R[v*3+1]=p[v]-.4,R[v*3+2]=L,z[v*2]=I/(s-1),z[v*2+1]=1-C/(r-1)}let S=new Uint32Array((s-1)*(r-1)*6),T=0;for(let C=0;C<r-1;C++)for(let I=0;I<s-1;I++){let v=C*
s+I,j=v+1,L=v+s,G=L+1;S[T++]=v,S[T++]=L,S[T++]=j,S[T++]=j,S[T++]=L,S[T++]=G}let A=new x.BufferGeometry;A.setAttribute("position",new x.BufferAttribute(
R,3)),A.setAttribute("uv",new x.BufferAttribute(z,2)),A.setIndex(new x.BufferAttribute(S,1)),A.computeVertexNormals();let h=new x.CanvasTexture(M);h.colorSpace=
x.SRGBColorSpace,h.anisotropy=Ue;let E=new x.Mesh(A,new x.MeshStandardMaterial({map:h,roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:6}));
J.add(E);let k=new x.Mesh(new x.PlaneGeometry(6e4,6e4),new x.MeshStandardMaterial({color:new x.Color(`rgb(${nt})`),roughness:1}));k.rotation.x=-Math.PI/
2,k.position.y=d-2,J.add(k),_.base={nx:s,ny:r,sx:l,sy:w,h:p,ok:c,zmin:d,zmax:f,canvas:M,mesh:E,cellArea:l*w,nOk:u};let P=Math.ceil(o/N),B=Math.ceil(n/
N);for(let C=0;C<B;C++)for(let I=0;I<P;I++){let v=e.minx+I*N,j=e.miny+C*N,L=Math.floor((v-e.minx)/l),G=Math.ceil((v+N-e.minx)/l),Z=Math.floor((e.maxy-
j-N)/w),V=Math.ceil((e.maxy-j)/w),st=!1;for(let vt=Math.max(0,Z-1);vt<=Math.min(r-1,V+1)&&!st;vt++)for(let rt=Math.max(0,L-1);rt<=Math.min(s-1,G+1);rt++)
if(c[vt*s+rt]){st=!0;break}if(!st)continue;let[qt,Jt]=gt(v+N/2,j+N/2),kt={key:I+","+C,ti:I,tj:C,e0:v,n0:j,cx:qt,cz:Jt,lod:-1,want:-1,loading:!1,mesh:null,
h:null,seg:0};_.tiles.set(kt.key,kt),_.active.push(kt)}}function Hn(t,e,o,n,a,s,r,i){let c=document.createElement("canvas");c.width=r,c.height=i;let d=c.
getContext("2d"),f=document.createElement("canvas");f.width=o,f.height=n;let u=f.getContext("2d"),p=u.createImageData(o,n);for(let l=0;l<n;l++)for(let w=0;w<
o;w++){let y=l*o+w,m=y*4;if(!e[y]){p.data[m]=nt[0],p.data[m+1]=nt[1],p.data[m+2]=nt[2],p.data[m+3]=255;continue}let g=(t[y]-a)/Math.max(1,s-a),M=t[Math.
min(y+1,t.length-1)]-t[Math.max(y-1,0)],R=t[Math.min(y+o,t.length-1)]-t[Math.max(y-o,0)],z=F(.8-(M-R)*.02,.4,1.2);p.data[m]=(110+90*g)*z,p.data[m+1]=(140+
40*(1-g))*z,p.data[m+2]=(80+30*g)*z,p.data[m+3]=255}return u.putImageData(p,0,0),d.imageSmoothingEnabled=!0,d.drawImage(f,0,0,r,i),c}function We(t,e){
let o=_.base,n=$.dtm.bounds,a=F((t-n.minx)/o.sx,0,o.nx-1.001),s=F((n.maxy-e)/o.sy,0,o.ny-1.001),r=a|0,i=s|0,c=a-r,d=s-i,f=i*o.nx+r;return(o.h[f]*(1-c)+
o.h[f+1]*c)*(1-d)+(o.h[f+o.nx]*(1-c)+o.h[f+o.nx+1]*c)*d}function Pn(t,e){let o=$.dtm.bounds,n=_.tiles.get(Math.floor((t-o.minx)/N)+","+Math.floor((e-o.
miny)/N));if(n&&n.h){let a=n.seg,s=N/a,r=a+1,i=F((t-n.e0)/s,0,a-1e-4),c=F((n.n0+N-e)/s,0,a-1e-4),d=i|0,f=c|0,u=i-d,p=c-f,l=f*r+d;return(n.h[l]*(1-u)+n.
h[l+1]*u)*(1-p)+(n.h[l+r]*(1-u)+n.h[l+r+1]*u)*p}return We(t,e)}var Y=(t,e)=>{let[o,n]=Et(t,e);return Pn(o,n)};function Ut(t,e){let n=(Y(t+2,e)-Y(t-2,e))/
4,a=(Y(t,e+2)-Y(t,e-2))/4;return Math.atan(Math.hypot(n,a))*180/Math.PI}function Wt(t,e){let o=_.base,n=$.dtm.bounds,a=Math.round((t-n.minx)/o.sx),s=Math.
round((n.maxy-e)/o.sy);return a>=0&&s>=0&&a<o.nx&&s<o.ny&&!!o.ok[s*o.nx+a]}var Ke=ue(new x.MeshStandardMaterial({color:"#b9a37f",roughness:1,side:x.DoubleSide,
polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));function Ve(t){let e=$.dtm.bounds,o=new Map,n=[];t.forEach((a,s)=>{let r=a.coords,i=[];
for(let f=0;f<r.length-1;f++){let[u,p]=r[f],[l,w]=r[f+1],y=Math.max(1,Math.ceil(Math.hypot(l-u,w-p)/2));for(let m=0;m<y;m++)i.push(u+(l-u)*m/y,p+(w-p)*
m/y)}let c=r[r.length-1];i.push(c[0],c[1]);let d=new Float64Array(i);n.push({P:d,w:a.width||7});for(let f=0;f<d.length;f+=2){let u=Math.floor((d[f]-e.
minx)/N)+","+Math.floor((d[f+1]-e.miny)/N),p=o.get(u);p||(p=new Set,o.set(u,p)),p.add(s)}}),$.roads=n,$.roadBins=o}function $n(t,e,o){let n=$.roadBins&&
$.roadBins.get(t.key);if(!n)return null;let a=N/o,s=o+1,r=t.e0,i=t.n0,c=2,d=(m,g)=>{let M=F((m-r)/a,0,o-1e-4),R=F((i+N-g)/a,0,o-1e-4),z=M|0,S=R|0,T=M-
z,A=R-S,h=S*s+z;return(e[h]*(1-T)+e[h+1]*T)*(1-A)+(e[h+s]*(1-T)+e[h+s+1]*T)*A},f=[],u=[],p=[];for(let m of n){let{P:g,w:M}=$.roads[m],R=[],z=()=>{if(R.
length>=2){let S=f.length/3,T=0;for(let A=0;A<R.length;A++){let[h,E]=R[A],[k,P]=R[Math.max(0,A-1)],[B,C]=R[Math.min(R.length-1,A+1)],I=B-k,v=C-P,j=Math.
hypot(I,v)||1;I/=j,v/=j,A&&(T+=Math.hypot(h-R[A-1][0],E-R[A-1][1]));for(let L of[1,-1]){let G=h-v*M/2*L,Z=E+I*M/2*L,[V,st]=gt(G,Z);f.push(V,Math.max(d(
G,Z),d(h,E))+.12,st),u.push(L>0?0:1,T/M)}if(A){let L=S+(A-1)*2;p.push(L,L+1,L+2,L+1,L+3,L+2)}}}R=[]};for(let S=0;S<g.length;S+=2){let T=g[S],A=g[S+1];
T>=r-c&&T<=r+N+c&&A>=i-c&&A<=i+N+c?R.push([T,A]):R.length&&(R.push([T,A]),z())}z()}if(!p.length)return null;let l=new x.BufferGeometry;l.setAttribute(
"position",new x.Float32BufferAttribute(f,3)),l.setAttribute("uv",new x.Float32BufferAttribute(u,2));let w=new Float32Array(f.length);for(let m=1;m<w.
length;m+=3)w[m]=1;l.setAttribute("normal",new x.BufferAttribute(w,3)),l.setIndex(p);let y=new x.Mesh(l,Ke);return y.receiveShadow=!0,y.renderOrder=1,
y}function he(t){J.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material!==Ke&&(e.material.map&&e.material.map.dispose(),e.
material.dispose())})}async function Dn(t,e){let o=Ht[e],n=o.seg,a=n+1,s=t.e0,r=t.n0,[i,c]=await Promise.all([$.dtm.heights(s,r,s+N,r+N,a,a),$.ortho?$.
ortho.image(s,r,s+N,r+N,o.tex,o.tex):null]),d=i.h;for(let h=0;h<a;h++)for(let E=0;E<a;E++){let k=h*a+E;i.ok[k]||(d[k]=We(s+E*N/n,r+N-h*N/n)-.3)}let f=a*
a+4*a,u=new Float32Array(f*3),p=new Float32Array(f*2),l=$.ortho?null:new Float32Array(f*3),w=N/n,y=(h,E,k,P)=>{let[B,C]=gt(s+E*w,r+N-k*w);u[h*3]=B,u[h*
3+1]=P,u[h*3+2]=C,p[h*2]=E/n,p[h*2+1]=1-k/n};for(let h=0;h<a;h++)for(let E=0;E<a;E++)y(h*a+E,E,h,d[h*a+E]);let m=[];for(let h=0;h<a;h++)m.push([h,0]);
for(let h=0;h<a;h++)m.push([n,h]);for(let h=n;h>=0;h--)m.push([h,n]);for(let h=n;h>=0;h--)m.push([0,h]);let g=[];for(let h=0;h<n;h++)for(let E=0;E<n;E++){
let k=h*a+E,P=k+1,B=k+a,C=B+1;g.push(k,B,P,P,B,C)}let M=a*a,R=[];for(let h=0;h<m.length&&M<f;h++){let[E,k]=m[h];y(M,E,k,d[k*a+E]-6),R.push([k*a+E,M]),
M++}for(let h=0;h<R.length-1;h++){let[E,k]=R[h],[P,B]=R[h+1];g.push(E,k,P,P,k,B)}let z=new x.BufferGeometry;z.setAttribute("position",new x.BufferAttribute(
u.subarray(0,M*3),3)),z.setAttribute("uv",new x.BufferAttribute(p.subarray(0,M*2),2)),z.setIndex(g);let S=new Float32Array(M*3);for(let h=0;h<a;h++)for(let E=0;E<
a;E++){let k=d[h*a+Math.max(0,E-1)],P=d[h*a+Math.min(n,E+1)],B=d[Math.max(0,h-1)*a+E],C=d[Math.min(n,h+1)*a+E],I=(P-k)/(((E>0)+(E<n))*w),v=(C-B)/(((h>
0)+(h<n))*w),j=Math.hypot(I,1,v),L=(h*a+E)*3;S[L]=-I/j,S[L+1]=1/j,S[L+2]=-v/j}for(let[h,E]of R)S[E*3]=S[h*3],S[E*3+1]=S[h*3+1],S[E*3+2]=S[h*3+2];z.setAttribute(
"normal",new x.BufferAttribute(S,3));let T;if(c){let h=new x.CanvasTexture(c);h.colorSpace=x.SRGBColorSpace,h.anisotropy=Ue,h.wrapS=h.wrapT=x.ClampToEdgeWrapping,
T=ue(new x.MeshStandardMaterial({map:h,roughness:1,metalness:0}))}else{let h=_.base,E=new x.Color,k=new Float32Array(M*3);for(let P=0;P<M;P++){let B=(u[P*
3+1]-h.zmin)/Math.max(1,h.zmax-h.zmin);E.setRGB(.43+.35*B,.55-.15*B,.31+.1*B,x.SRGBColorSpace),k[P*3]=E.r,k[P*3+1]=E.g,k[P*3+2]=E.b}z.setAttribute("co\
lor",new x.BufferAttribute(k,3)),T=ue(new x.MeshStandardMaterial({vertexColors:!0,roughness:1}))}let A=new x.Mesh(z,T);if(A.receiveShadow=!0,e<=1&&$.roads){
let h=$n(t,d,n);h&&A.add(h)}return{mesh:A,h:d,seg:n}}function Ln(t){t.mesh&&(he(t.mesh),t.mesh=null,t.h=null,t.lod=-1)}var Pt=0,Cn=3;function Ct(){if(!_.
base)return;let t=b.x,e=b.z,n=1+(b.fly?Math.max(0,b.y-Y(t,e)):0)/250,a=[];for(let s of _.active){let r=Math.max(0,Math.hypot(s.cx-t,s.cz-e)-N*.7),i=-1;
for(let c=0;c<Ht.length;c++)if(r<Ht[c].dist*n){i=c;break}s.want=i,i<0&&s.mesh&&r>Ht[Ht.length-1].dist*n*1.15&&Ln(s),i>=0&&i!==s.lod&&!s.loading&&!(s.failAt&&
performance.now()-s.failAt<8e3)&&a.push([r,s])}a.sort((s,r)=>s[0]-r[0]),_.queue=a.length;for(let[,s]of a){if(Pt>=Cn)break;let r=s.want;s.loading=!0,Pt++,
Dn(s,r).then(i=>{if(Pt--,s.loading=!1,s.want<0){he(i.mesh);return}let c=s.mesh;s.mesh=i.mesh,s.h=i.h,s.seg=i.seg,s.lod=r,J.add(i.mesh),c&&he(c),_.loaded++}).
catch(i=>{Pt--,s.loading=!1,s.failAt=performance.now(),console.error("Petak gagal dimuat",s.key,i)})}}function Ce(t,e){let o=[];for(let n of t.features||
[]){let a=n.geometry;if(!a)continue;let s=n.properties||{},r=String(s.jenis||s.JENIS||s.type||"batas"),i=a.type==="Polygon"?[a.coordinates]:a.type==="\
MultiPolygon"?a.coordinates:[];for(let c of i)o.push({jenis:r,rings:c})}return{name:e,features:o}}function oe(t){for(let e of t.features){e.bb=[1e18,1e18,
-1e18,-1e18];for(let[o,n]of e.rings[0])e.bb[0]=Math.min(e.bb[0],o),e.bb[1]=Math.min(e.bb[1],n),e.bb[2]=Math.max(e.bb[2],o),e.bb[3]=Math.max(e.bb[3],n)}
return t.kinds=[...new Set(t.features.map(e=>e.jenis))],t}function ze(t,e,o){let n=!1;for(let a=0,s=t.length-1;a<t.length;s=a++){let[r,i]=t[a],[c,d]=t[s];
i>o!=d>o&&e<(c-r)*(o-i)/(d-i)+r&&(n=!n)}return n}function ye(t,e){if(!$.batas)return null;let o=new Set;for(let n of $.batas.features)t<n.bb[0]||t>n.bb[2]||
e<n.bb[1]||e>n.bb[3]||ze(n.rings[0],t,e)&&!n.rings.slice(1).some(a=>ze(a,t,e))&&o.add(n.jenis);return o}var zn=t=>/jamrek/i.test(t)?"#ffdf5a":/buffer/i.
test(t)?"rgba(95,200,255,.8)":/koridor/i.test(t)?"rgba(95,200,255,.45)":/iup/i.test(t)?"#ff4b3e":"#ff9f43",jn=t=>/jamrek/i.test(t)?"area jamrek":/buffer/i.
test(t)?"buffer 200 m":/koridor/i.test(t)?"koridor jalan":t,b={x:0,z:0,y:0,vy:0,yaw:0,pitch:-.08,fly:!1,onGround:!1},Bn=1.65,q={},ut=!1,Bt=!0,at=!1,ae=!1,
ot=!1,it=!1;addEventListener("keydown",t=>{if(ut){if(t.code==="Tab"){t.preventDefault(),Vt();return}if(q[t.code]=!0,!(Bt&&!at))switch(t.code){case"Key\
E":Me();break;case"KeyR":W("Aksi sulam/pupuk aktif setelah titik tanam dimuat");break;case"KeyF":b.fly=!b.fly,b.vy=0,b.fly&&(b.y+=25),W(b.fly?"\u{1F681} Mode\
 drone \xB7 Space naik, C turun, Shift cepat":"\u{1F6B6} Mode jalan kaki");break;case"KeyG":qe(b.x,b.z);break;case"KeyM":zt();break;case"KeyH":ae=!ae,
document.body.classList.toggle("nohud",ae);break;case"KeyB":In();break;case"KeyV":K&&(K.setVisible(!K.visible),K.update(X.position,b.fly,!0),W(K.visible?
"\u{1F333} Pohon: tampil":"Pohon: sembunyi"));break;case"KeyQ":Je();break;case"BracketRight":case"BracketLeft":W("Prediksi per tahun aktif setelah tit\
ik tanam dimuat");break;case"Space":!b.fly&&b.onGround&&(b.vy=5.2,b.onGround=!1),t.preventDefault();break}}});addEventListener("keyup",t=>{q[t.code]=!1});
addEventListener("blur",()=>{for(let t in q)q[t]=!1});var yt=tt.domElement;function Kt(){try{let t=yt.requestPointerLock&&yt.requestPointerLock();t&&t.
catch&&t.catch(()=>me())}catch{me()}}function me(){at||(at=!0,W("Klik-tahan & geser mouse untuk melihat sekeliling")),pe(!1)}document.addEventListener(
"pointerlockchange",()=>{document.pointerLockElement===yt?(at=!1,pe(!1)):!at&&!ot&&!it&&pe(!0)});document.addEventListener("pointerlockerror",me);var we=!1;
yt.addEventListener("mousedown",t=>{if(ut){if(document.pointerLockElement===yt){t.button===0&&Me();return}at&&(we=!0)}});addEventListener("mouseup",()=>we=
!1);yt.addEventListener("contextmenu",t=>t.preventDefault());addEventListener("mousemove",t=>{let e=document.pointerLockElement===yt;if(!e&&!(at&&we))
return;let o=e?.0022:.004;b.yaw-=t.movementX*o,b.pitch=F(b.pitch-t.movementY*o,-1.5,1.5)});function pe(t){Bt=t,H("pause").classList.toggle("show",t&&ut&&
!ot&&!it)}H("pause").onclick=()=>Kt();var ct=[],$t=!0;function qe(t,e){let o=Y(t,e),n=Ut(t,e);if(ct.some(u=>Math.hypot(u.x-t,u.z-e)<2.5)){W("Sudah ada\
 penanda di dekat sini");return}let a=new x.Group;a.position.set(t,o,e);let s=new x.Mesh(new x.CylinderGeometry(.03,.03,2,6),new x.MeshStandardMaterial(
{color:"#ddd"}));s.position.y=1,a.add(s);let r=new x.Mesh(new x.PlaneGeometry(.7,.45),new x.MeshStandardMaterial({color:n>et?"#e0322b":"#f2c641",side:x.DoubleSide}));
r.position.set(.35,1.75,0),a.add(r),a.visible=$t,J.add(a);let[i,c]=Et(t,e),d=ye(i,c),f={x:t,z:e,y:o,slope:n,E:i,N:c,obj:a,zone:d&&d.size?[...d].join("\
, "):"di luar batas",id:"P-"+String(ct.length+1).padStart(2,"0")};ct.push(f),W(`\u{1F6A9} ${f.id}: lereng ${O(n)}\xB0 ${n>et?"\u2014 melebihi batas "+
et+"\xB0":"\u2014 masih \u2264 "+et+"\xB0"}`,n>et?"bad":"ok")}function In(){$t=!$t,ct.forEach(t=>t.obj.visible=$t),W($t?"Penanda: tampil":"Penanda: se\
mbunyi")}var bt=null,Dt=null,At=new x.Vector3;function Gn(){X.getWorldDirection(At);let t=X.position,e=null,o=1e9;for(let n of ct){let a=new x.Vector3(
n.x,n.y+1.4,n.z),s=a.clone().sub(t),r=s.length();if(r>8)continue;let i=At.angleTo(s);i>Math.atan2(.7,r)+.05||i+r*.05<o&&(o=i+r*.05,e={kind:"flag",ref:n,
p:a})}if(!e)for(let n=.5;n<30;n+=.25){let a=t.x+At.x*n,s=t.y+At.y*n,r=t.z+At.z*n;if(s<=Y(a,r)+.05){e={kind:"ground",p:new x.Vector3(a,s,r)};break}}return e}
function On(t){return t?t.kind==="flag"?`<b>[E]</b> Periksa penanda <small>${t.ref.id}</small>`:"<b>[E]</b> Periksa titik tanah":""}function Me(){let t=bt;
if(!t)return;let e;if(t.kind==="flag"){let o=t.ref;e=`<div class="ck">PENANDA</div><h3>${o.id}</h3><div class="cs">${o.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${O(o.E,1)} \xB7 N ${O(o.N,1)}</td></tr><tr><td>Elevasi</td><td>${O(o.y,2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${o.slope>et?"bad":"ok"}">${O(o.slope)}\xB0</span></td></tr></table>`}else{let o=t.p,[n,a]=Et(o.x,o.z),
s=Ut(o.x,o.z),r=ye(n,a);e=`<div class="ck">TITIK TANAH</div><h3>${O(Y(o.x,o.z),2)} m dpl</h3><div class="cs">${r&&r.size?[...r].join(", "):Wt(n,a)?"di\
 luar batas":"di luar data DTM"}</div><table>
      <tr><td>Koordinat</td><td>E ${O(n,1)} \xB7 N ${O(a,1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${s>et?"bad":s>15?"warn":"ok"}">${O(s)}\
\xB0</span> (${O(Math.tan(s*Math.PI/180)*100,0)}%)</td></tr>
      <tr><td>Jarak</td><td>${O(X.position.distanceTo(o),1)} m</td></tr></table><div class="hint">Tekan G untuk menancapkan penanda di posisi berdiri.\
</div>`}Dt=t,H("card").innerHTML=e,H("card").classList.add("show")}function Je(){Dt=null,H("card").classList.remove("show")}function Ye(){let t=_.base,
e=t.nOk*t.cellArea/1e4,o=ct.filter(a=>a.slope>et).length,n=`<h2>Laporan \xB7 ${$.site}</h2><div class="cs">${new Date().toLocaleString("id-ID")} \xB7 3D \
Maker Prediction ${Oe}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${$.dtm.name}</td></tr><tr><td>Ortho</td><td>${$.ortho?$.ortho.name:"\u2014"}</td></tr><tr><td>Batas</td><td\
>${$.batas?$.batas.name:"\u2014"}</td></tr>
  <tr><td>Sistem koordinat</td><td>${$.dtm.epsg?"EPSG:"+$.dtm.epsg:"tidak diketahui"}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${O(e,0)} ha</\
td></tr>
  <tr><td>Rentang elevasi</td><td>${O(t.zmin,1)} s.d. ${O(t.zmax,1)} m</td></tr></table>
  <h4>Penanda lapangan (${ct.length}, ${o} melebihi ${et}\xB0)</h4>`;return n+=ct.length?`<table>${ct.map(a=>`<tr><td>${a.id}</td><td>E ${O(a.E,1)} \xB7 \
N ${O(a.N,1)} \xB7 ${O(a.y,1)} m \xB7 lereng ${O(a.slope)}\xB0 \xB7 ${a.zone}</td></tr>`).join("")}</table>`:'<div class="cs">Belum ada penanda. Tekan\
 G di lapangan.</div>',n}function Nn(){let t=document.createElement("div");return t.innerHTML=Ye().replace(/<\/tr>/g,`
`).replace(/<\/td><td>/g,": ").replace(/<\/h[24]>/g,`
`),t.textContent}function Vt(){it=!it,H("report").classList.toggle("show",it),it?(document.pointerLockElement&&document.exitPointerLock(),H("pause").classList.
remove("show"),H("reportBody").innerHTML=Ye()):at||Kt()}H("reportClose").onclick=()=>Vt();H("reportCopy").onclick=()=>{navigator.clipboard&&navigator.
clipboard.writeText(Nn()).then(()=>W("Laporan disalin","ok")).catch(()=>W("Gagal menyalin","bad"))};function W(t,e=""){let o=document.createElement("d\
iv");o.className="toast "+e,o.innerHTML=t,H("toasts").appendChild(o),setTimeout(()=>o.classList.add("out"),3400),setTimeout(()=>o.remove(),3900)}var Xe=H(
"minimap"),lt=Xe.getContext("2d"),mt=H("bigmap"),_t=mt.getContext("2d");function Ze(t,e,o){if($.roads){t.strokeStyle="rgba(235,215,170,.9)",t.lineWidth=
Math.max(1.2,o*.9);for(let n of $.roads){t.beginPath();for(let i=0;i<n.P.length;i+=8){let[c,d]=e(n.P[i],n.P[i+1]);i?t.lineTo(c,d):t.moveTo(c,d)}let a=n.
P.length,[s,r]=e(n.P[a-2],n.P[a-1]);t.lineTo(s,r),t.stroke()}}if($.batas){for(let n of $.batas.features){t.strokeStyle=zn(n.jenis),t.lineWidth=/buffer|koridor/i.
test(n.jenis)?1:/iup/i.test(n.jenis)?o*1.6:o,t.setLineDash(/iup/i.test(n.jenis)?[8,5]:[]);for(let a of n.rings)t.beginPath(),a.forEach(([s,r],i)=>{let[
c,d]=e(s,r);i?t.lineTo(c,d):t.moveTo(c,d)}),t.stroke()}t.setLineDash([])}}function Qe(t,e){for(let o of ct){let[n,a]=e(o.E,o.N);t.fillStyle=o.slope>et?
"#e0322b":"#f2c641",t.fillRect(n-2,a-7,6,4),t.fillStyle="#fff",t.fillRect(n-2,a-7,1,9)}}function tn(t,e,o,n=1){t.save(),t.translate(e,o),t.rotate(-b.yaw),
t.fillStyle="#ff7a1a",t.strokeStyle="#fff",t.lineWidth=2,t.beginPath(),t.moveTo(0,-9*n),t.lineTo(6*n,7*n),t.lineTo(0,3*n),t.lineTo(-6*n,7*n),t.closePath(),
t.fill(),t.stroke(),t.restore()}function Fn(){let t=Xe.width,e=300,o=t/(2*e),n=$.dtm.bounds,a=_.base.canvas,[s,r]=Et(b.x,b.z);lt.fillStyle=`rgb(${nt})`,
lt.fillRect(0,0,t,t);let i=a.width/(n.maxx-n.minx),c=a.height/(n.maxy-n.miny);lt.drawImage(a,(s-e-n.minx)*i,(n.maxy-r-e)*c,2*e*i,2*e*c,0,0,t,t);let d=(f,u)=>[
(f-s+e)*o,(r-u+e)*o];Ze(lt,d,1.5),Qe(lt,d),tn(lt,t/2,t/2),lt.fillStyle="#fff",lt.font="bold 12px Segoe UI",lt.fillText("U",t/2-4,13)}function se(t,e){
let o=$.dtm.bounds;return[(t-o.minx)/(o.maxx-o.minx)*mt.width,(o.maxy-e)/(o.maxy-o.miny)*mt.height]}function en(){_t.drawImage(_.base.canvas,0,0,mt.width,
mt.height),Ze(_t,se,1.5),Qe(_t,se);let[t,e]=Et(b.x,b.z),[o,n]=se(t,e);tn(_t,o,n,1.3)}function zt(){if(ot=!ot,H("map").classList.toggle("show",ot),ot){
document.pointerLockElement&&document.exitPointerLock(),H("pause").classList.remove("show");let t=$.dtm.bounds,e=(t.maxx-t.minx)/(t.maxy-t.miny),o=innerWidth*
.86,n=o/e;n>innerHeight*.8&&(n=innerHeight*.8,o=n*e),mt.width=o,mt.height=n,en()}else at||Kt()}mt.addEventListener("click",t=>{let e=mt.getBoundingClientRect(),
o=$.dtm.bounds,n=o.minx+(t.clientX-e.left)/e.width*(o.maxx-o.minx),a=o.maxy-(t.clientY-e.top)/e.height*(o.maxy-o.miny);if(!Wt(n,a)){W("Lokasi itu di l\
uar data DTM","bad");return}xe(n,a),W("\u{1F4CD} Pindah lokasi"),en()});H("mapClose").onclick=()=>zt();addEventListener("keydown",t=>{ot&&t.code==="Ke\
yM"&&Bt&&zt(),t.code==="Escape"&&(ot||it)&&(ot&&zt(),it&&Vt())});function xe(t,e){let[o,n]=gt(t,e);b.x=o,b.z=n,b.vy=0,b.y=Y(o,n)+(b.fly?40:0),Ct()}function _n(){
let t=(Math.atan2(-Math.sin(b.yaw),Math.cos(b.yaw))*180/Math.PI+360)%360,e={0:"U",45:"TL",90:"T",135:"TG",180:"S",225:"BD",270:"B",315:"BL"},o="",n=100;
for(let a=0;a<360;a+=15){let s=(a-t+540)%360-180;if(Math.abs(s)>n)continue;let r=e[a];o+=`<span style="left:${50+s/n*50}%" class="${r?"L":""}">${r||"\xB7"}\
</span>`}H("compass").innerHTML=o+`<b>${Math.round(t)}\xB0</b>`}var je=performance.now(),re=0,ie=0,ce=performance.now(),le=0,ge=0;function Lt(t){let e=q.
ShiftLeft||q.ShiftRight;q.ArrowLeft&&(b.yaw+=1.8*t),q.ArrowRight&&(b.yaw-=1.8*t),q.ArrowUp&&(b.pitch=F(b.pitch+1.2*t,-1.5,1.5)),q.ArrowDown&&(b.pitch=
F(b.pitch-1.2*t,-1.5,1.5));let o=0,n=0;q.KeyW&&(n+=1),q.KeyS&&(n-=1),q.KeyA&&(o-=1),q.KeyD&&(o+=1);let a=Math.hypot(o,n)||1;o/=a,n/=a;let s=Math.sin(b.
yaw),r=Math.cos(b.yaw),i=b.fly?e?120:30:e?9:4.3,c=$.dtm.bounds,[d,f]=gt(c.minx+2,c.miny+2),[u,p]=gt(c.maxx-2,c.maxy-2);if(b.x=F(b.x+(-s*n+r*o)*i*t,d,u),
b.z=F(b.z+(-r*n-s*o)*i*t,p,f),!b.fly&&K){let[m,g]=K.collide(b.x,b.z);b.x=m,b.z=g}let l=Y(b.x,b.z);b.fly?(q.Space&&(b.y+=i*.7*t),(q.KeyC||q.ControlLeft)&&
(b.y-=i*.7*t),b.y=F(b.y,l+.5,l+1500),b.onGround=!1):(b.vy-=18*t,b.y+=b.vy*t,b.y<=l?(l-b.y<.6?b.y=l:b.y+=(l-b.y)*Math.min(1,t*12),b.vy=0,b.onGround=!0):
b.onGround=b.y-l<.05);let w=(o||n)&&b.onGround&&!b.fly;Lt.bob=(Lt.bob||0)+(w?t*(e?13:9):0);let y=w?Math.sin(Lt.bob)*(e?.06:.035):0;nn(y)}function nn(t=0){
X.position.set(b.x,b.y+(b.fly?0:Bn)+t,b.z),X.rotation.set(b.pitch,b.yaw,0),J.userData.sky.position.copy(X.position);let e=b.fly?b.y-Y(b.x,b.z):0,o=F(70+
e*1.2,70,260),n=Y(b.x,b.z),a=o*2/2048,s=Math.round(b.x/a)*a,r=Math.round(b.z/a)*a;Q.target.position.set(s,n,r),Q.position.copy(Q.target.position).addScaledVector(
Rn,450),Math.abs(Q.shadow.camera.right-o)>5&&(Object.assign(Q.shadow.camera,{left:-o,right:o,top:o,bottom:-o}),Q.shadow.camera.updateProjectionMatrix()),
J.fog.near=700+e*2,J.fog.far=3800+e*6}function Un(){bt=Gn(),H("prompt").innerHTML=On(bt),H("prompt").classList.toggle("show",!!bt&&bt.kind==="flag"),H(
"cross").classList.toggle("hot",!!bt&&bt.kind==="flag"),Dt&&Dt.p&&X.position.distanceTo(Dt.p)>40&&Je();let[t,e]=Et(b.x,b.z),o=Y(b.x,b.z),n=Ut(b.x,b.z);
H("coord").textContent=`E ${O(t,1)} \xB7 N ${O(e,1)}`,H("elev").textContent=`${O(o,2)} m`+(b.fly?` \xB7 tinggi terbang ${O(b.y-o,0)} m`:""),H("slope").
textContent=`${O(n)}\xB0  (${O(Math.tan(n*Math.PI/180)*100,0)}%)`,H("slopebox").classList.toggle("bad",n>et),H("slopebox").classList.toggle("warn",n>15&&
n<=et),H("mode").textContent=b.fly?"\u{1F681} Drone":"\u{1F6B6} Jalan";let a=ye(t,e),s=$.batas&&$.batas.kinds.some(c=>/iup/i.test(c)),r=a?[...a].filter(
c=>!/iup/i.test(c)):[];H("where").textContent=(r.length?"Dalam "+[...new Set(r.map(jn))].sort().join(" \xB7 "):Wt(t,e)?"Di luar batas":"Di luar data D\
TM")+(s&&!(a&&[...a].some(c=>/iup/i.test(c)))?" \xB7 \u26A0 luar IUP":""),_n();let i=K&&K.stats?` \xB7 pohon 3D ${K.stats.near}, jauh ${O(K.stats.imp,
0)}`:"";H("load").textContent=(_.queue||Pt?`Memuat petak medan\u2026 (${_.queue} antre)`:`Petak termuat: ${_.active.filter(c=>c.mesh).length} dari ${_.
active.length}`)+i}function on(){let t=performance.now(),e=Math.min((t-je)/1e3,.05);je=t,$&&_.base&&(ut&&(!Bt||at)&&!ot&&!it?Lt(e):ut||(b.yaw+=e*.05,nn()),
re+=e,re>.25&&(re=0,Ct(),K&&K.update(X.position,b.fly)),K&&K.tick(t/1e3),ut&&(Un(),ie+=e,ie>.08&&(ie=0,Fn()))),le++;let o=performance.now();o-ce>1e3&&
(ge=Math.round(le*1e3/(o-ce)),le=0,ce=o,H("tag").textContent=`3D Maker Prediction \xB7 ${Oe} \xB7 ${ge} FPS`),tt.render(J,X),requestAnimationFrame(on)}
addEventListener("resize",()=>{tt.setSize(innerWidth,innerHeight),X.aspect=innerWidth/innerHeight,X.updateProjectionMatrix()});var dt={dtm:null,ortho:null,
batas:null};function Ee(t,e){dt[t]=e;let o={dtm:"fDtm",ortho:"fOrtho",batas:"fBatas"}[t];H(o).classList.toggle("ok",!!e),H(o).querySelector(".nm").textContent=
e?`${e.name} \xB7 ${O(e.size/1048576,1)} MB`:"",H("startBtn").disabled=!dt.dtm}document.querySelectorAll(".fi input").forEach(t=>t.addEventListener("c\
hange",()=>{t.files[0]&&Ee(t.dataset.k,t.files[0])}));async function Wn(t){if(/\.(geo)?json$/i.test(t.name))return"batas";if(!/\.tiff?$/i.test(t.name))
return null;try{return(await de(t)).spp>=3?"ortho":"dtm"}catch{return null}}addEventListener("dragover",t=>{t.preventDefault(),document.body.classList.
add("dragover")});addEventListener("dragleave",()=>document.body.classList.remove("dragover"));addEventListener("drop",async t=>{if(t.preventDefault(),
document.body.classList.remove("dragover"),!ut)for(let e of t.dataTransfer.files){let o=await Wn(e);o?Ee(o,e):W(`${e.name}: format tidak dikenali`,"ba\
d")}});function pt(t){H("busy").classList.add("show"),H("busyMsg").textContent=t}function Be(){H("busy").classList.remove("show")}var Ie=t=>t.type==="\
Polygon"?[t.coordinates]:t.type==="MultiPolygon"?t.coordinates:[],Kn=t=>t.type==="LineString"?[t.coordinates]:t.type==="MultiLineString"?t.coordinates:
[],ht=null;async function jt(t,e){try{pt("Membaca data\u2026");let o,n=null,a=null,s,r="File lokal",i=[],c=[];if(t==="demo"){let g=vn();o=g.dtm,n=g.ortho,
a=oe(g.batas),s="Data contoh (dummy)",r="Data contoh"}else if(t==="local"){let g=await de(dt.dtm);if(g.spp!==1)throw new Error("File DTM harus berisi \
1 band elevasi.");if(o=De(g),dt.ortho){let M=await de(dt.ortho);if(M.spp<3)throw new Error("File ortho harus berisi band RGB.");n=Le(M),M.epsg&&g.epsg&&
M.epsg!==g.epsg&&W("Peringatan: sistem koordinat ortho berbeda dengan DTM","bad")}dt.batas&&(a=oe(Ce(JSON.parse(await dt.batas.text()),dt.batas.name))),
s=(dt.dtm.name.split(/[_\s.]/)[0]||"Area").toUpperCase()}else{pt(`Membaca daftar file ${e.name} di Drive\u2026`);let g=await Pe(e),M=g["00_dasar"]||[],
R=M.filter(k=>/\.tiff?$/i.test(k.name)),z=R.find(k=>/dtm|dem/i.test(k.name)),S=R.find(k=>/ortho/i.test(k.name));if(!z)throw new Error(`Folder ${e.name}\
/00_dasar di Drive belum berisi file DTM.`);pt("Membuka DTM dari Drive\u2026"),o=De(await fe(await ne(z),z.name,+z.size)),S&&(pt("Membuka foto udara d\
ari Drive\u2026"),n=Le(await fe(await ne(S),S.name,+S.size))),pt("Membaca batas, jamrek, jalan, IUP\u2026");let T=[],A=Nt(g["02_jamrek"]||[]),h=M.find(
k=>/\.(geo)?json$/i.test(k.name));if(h){let k=Ce(JSON.parse(new TextDecoder().decode(await te(h))),h.name);T.push(...k.features.filter(P=>!(A.length&&
/jamrek/i.test(P.jenis))))}for(let k of A){let P=await Ft(k),B=$e(k.base);c.push(B);for(let C of P.feats)for(let I of Ie(C.geometry))T.push({jenis:"ja\
mrek",period:B.label,rings:I})}for(let k of Nt(g["06_pendukung"]||[]).filter(P=>/jalan|road/i.test(P.base))){let P=await Ft(k);for(let B of P.feats)for(let C of Kn(
B.geometry))C.length>1&&i.push({coords:C,width:+(B.properties.LEBAR_M||B.properties.lebar_m)||7})}let E=ht.kids.find(k=>/^00_umum$/i.test(k.name));if(E)
for(let k of Nt(await Rt(E.id)).filter(P=>/iup|tambang/i.test(P.base))){let P=await Ft(k);for(let B of P.feats)for(let C of Ie(B.geometry))T.push({jenis:"\
IUP",rings:C})}a=T.length?oe({name:`Drive \xB7 ${Mt}/${e.name}`,features:T}):null,s=e.name.toUpperCase(),r="Google Drive";try{localStorage.setItem("3d\
mp_site",e.name)}catch{}}let d=o.bounds;$={dtm:o,ortho:n,batas:a,site:s,source:r,periods:c,cx:Math.round((d.minx+d.maxx)/2),cy:Math.round((d.miny+d.maxy)/
2)},i.length&&Ve(i),await An(pt);let f=$.cx,u=$.cy,p=a?a.features.filter(g=>/jamrek/i.test(g.jenis)):[];if(p.length){let g=p.reduce((M,R)=>(R.bb[2]-R.
bb[0])*(R.bb[3]-R.bb[1])>(M.bb[2]-M.bb[0])*(M.bb[3]-M.bb[1])?R:M);f=(g.bb[0]+g.bb[2])/2,u=(g.bb[1]+g.bb[3])/2}if(!Wt(f,u)){let g=_.base,M=1e18,R=f,z=u;
for(let S=0;S<g.ny;S++)for(let T=0;T<g.nx;T++)if(g.ok[S*g.nx+T]){let A=d.minx+T*g.sx,h=d.maxy-S*g.sy,E=(A-f)**2+(h-u)**2;E<M&&(M=E,R=A,z=h)}f=R,u=z}pt(
"Menyiapkan pohon\u2026"),K||(K=new It(J,tt,Y),await K.build()),$.trees=K.plantInPolygons(p.length?p:a?a.features.filter(g=>!/buffer|koridor|iup/i.test(
g.jenis)):[],gt,4,"ilustrasi",$.roads),xe(f,u),b.fly=!0,b.y=Y(b.x,b.z)+60,b.pitch=-.35;let l=_.base;H("siteName").textContent=$.site;let w=(g,M)=>`<di\
v class="r"><span>${g}</span><span>${M}</span></div>`,y=[...new Map(c.map(g=>[g.key,g])).values()].sort((g,M)=>g.sort-M.sort).map(g=>g.label);H("info").
innerHTML=w("Sumber",r+(U.user&&r==="Google Drive"?` \xB7 ${xt(U.user.emailAddress)}`:""))+w("DTM",`${O(o.res,1)} m \xB7 ${o.epsg?"EPSG:"+o.epsg:"CRS \
?"}`)+w("Ortho",n?`${O(n.res,2)} m`:"tidak ada")+w("Luas berdata",`\xB1${O(l.nOk*l.cellArea/1e4,0)} ha`)+w("Elevasi",`${O(l.zmin,0)} s.d. ${O(l.zmax,0)}\
 m`)+w("Jamrek",p.length?`${p.length} polygon${y.length?" \xB7 "+xt(y.join(", ")):""}`:"\u2014")+w("Jalan",$.roads?`${$.roads.length} ruas`:"\u2014")+
w("Batas IUP",a&&a.kinds.some(g=>/iup/i.test(g))?"ada":"\u2014")+w("Pohon",$.trees?`${O($.trees,0)} \xB7 <span class="warn">ilustrasi</span>`:"belum a\
da (perlu batas/titik tanam)"),H("year").innerHTML=[0,1,2,3,4,5].map(g=>`<span class="${g===0?"on":""}">Th-${g}</span>`).join(""),o.epsg&&o.epsg!==32650&&
W(`Sistem koordinat EPSG:${o.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`),pt("Membangun medan 3D\u2026"),Ct();let m=performance.now();
for(;performance.now()-m<2e4;){await new Promise(M=>setTimeout(M,150)),Ct();let g=_.active.filter(M=>M.want===0);if(g.length&&g.every(M=>M.lod===0))break}
Be(),ut=!0,document.body.classList.remove("pre"),H("start").classList.remove("show"),Kt(),W(`Selamat datang di ${xt($.site)}. Mulai dari udara (mode d\
rone) \xB7 tekan F untuk turun berjalan`),$.trees&&setTimeout(()=>W("\u{1F333} Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam"),
1500)}catch(o){console.error(o),Be(),W("Gagal membuka data: "+xt(o.message),"bad")}}var xt=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",
">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),an=/(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname)||location.hostname==="localhost";an?Re():
H("gMsg").textContent="Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.";async function Ge(){
try{H("gBtn").disabled=!0,H("gMsg").textContent="Menunggu login Google\u2026",await Ot("");let t=await Ae();H("gUser").textContent=t.emailAddress,H("g\
Msg").textContent=`Mencari folder "${Mt}" di Drive\u2026`,ht=await ee(),H("gMsg").textContent="Pilih site:";let e=null;try{e=localStorage.getItem("3dm\
p_site")}catch{}H("sites").innerHTML=ht.sites.map((o,n)=>`<button class="btn site${o.name===e?" last":""}" data-i="${n}">${xt(o.name)}</button>`).join(
""),H("sites").querySelectorAll("button").forEach(o=>o.onclick=()=>jt("drive",ht.sites[+o.dataset.i])),H("gBtn").textContent="Ganti akun",H("gBtn").disabled=
!1}catch(t){H("gBtn").disabled=!1,H("gMsg").textContent="Gagal: "+t.message}}H("gBtn").onclick=()=>{if(!an){W("Buka https://3d-maker-prediction.vercel\
.app untuk login Google","bad");return}ht?(ht=null,H("sites").innerHTML="",Ot("select_account").then(Ge).catch(t=>H("gMsg").textContent="Gagal: "+t.message)):
Ge()};U.onExpired=()=>{H("relogin").classList.add("show")};H("reloginBtn").onclick=async()=>{try{await Ot(""),H("relogin").classList.remove("show"),_.
active.forEach(t=>{t.failAt=0}),W("Login diperbarui","ok")}catch(t){W("Gagal login: "+xt(t.message),"bad")}};H("startBtn").onclick=()=>jt("local");H("\
demoBtn").onclick=()=>jt("demo");X.position.set(0,200,400);X.lookAt(0,0,0);on();window.__app={driveTest:async()=>(U.token="test",U.exp=Date.now()+3e6,
U.headers.Authorization="Bearer test",ht=await ee(),ht.sites.map(t=>t.name)),openDrive:t=>jt("drive",ht.sites[t]),prepRoads:Ve,get forest(){return K},
keys:q,get state(){return{started:ut,paused:Bt,dragLook:at,mapOpen:ot,reportOpen:it}},player:b,W:_,get D(){return $},step:Lt,updateTiles:Ct,hAt:Y,slopeAt:Ut,
teleport:xe,placeFlag:qe,toggleMap:zt,toggleReport:Vt,interact:Me,get fps(){return ge},openData:jt,setPicked:Ee,scene:J,camera:X,renderer:tt};
