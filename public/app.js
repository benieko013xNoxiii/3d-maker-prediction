import*as y from"three";import{fromBlob as $n}from"geotiff";import*as z from"three";import{Tree as mn,TreePreset as pn}from"@dgreenheck/ez-tree";var Et=[{key:"payung",label:"Tajuk payung",base:"Ash Medium",w:.3,
mod:t=>{t.leaves.type="ash",t.branch.angle[1]=68,t.branch.angle[2]=70,t.branch.start[1]=.38,t.leaves.count=8,t.leaves.size*=1.35}},{key:"bulat",label:"\
Tajuk bulat",base:"Oak Medium",w:.25,mod:t=>{t.leaves.count=8,t.leaves.size*=1.3,t.leaves.tint=14215376}},{key:"lonjong",label:"Tajuk lonjong",base:"A\
spen Medium",w:.18,mod:t=>{t.leaves.type="ash",t.bark.type="oak",t.bark.tint=12101776,t.leaves.count=12,t.leaves.size*=1.5,t.leaves.tint=16777215}},{key:"\
kerucut",label:"Tajuk kerucut",base:"Pine Medium",w:.09,mod:t=>{t.leaves.count=12,t.branch.children[0]=38,t.leaves.size*=1.3}},{key:"semak",label:"Sem\
ak / bibit",base:"Bush 1",w:.18,mod:t=>{t.leaves.count=6,t.leaves.size*=1.25}}];function gn(t){t.leaves.size*=Math.sqrt(t.leaves.count/Math.max(4,Math.
round(t.leaves.count*.55))),t.leaves.count=Math.max(4,Math.round(t.leaves.count*.55));let e=t.branch.levels;e>=3&&t.branch.children[String(e-1)]>3&&(t.
branch.children[String(e-1)]=3);for(let n in t.branch.sections)t.branch.sections[n]=Math.max(2,Math.round(t.branch.sections[n]*.45));for(let n in t.branch.
segments)t.branch.segments[n]=Math.max(3,Math.round(t.branch.segments[n]*.6))}function $t(t){let e=Math.imul(t^2654435769,2246822507);return e^=e>>>13,
e=Math.imul(e,3266489909),e^=e>>>16,(e>>>0)/4294967296}var Nt=class{constructor(e,n,o){this.scene=e,this.renderer=n,this.hAt=o,this.models=[],this.ready=
!1,this.visible=!0,this.n=0,this.data=null,this.label="",this.near=[],this.imp=null,this.R0=19,this.R1=560,this.CAP0=60,this.CAP1=26e3,this.lim0=60,this.
lim1=26e3,this.last=new z.Vector3(1e9,0,0)}async build(){for(let e of Et){let n=JSON.parse(JSON.stringify(pn[e.base]));e.mod(n),gn(n);let o=new mn;o.loadFromJson(
n);let a=new z.Box3().setFromObject(o),s=a.max.y-a.min.y,r=Math.max(a.max.x-a.min.x,a.max.z-a.min.z),i=(a.max.x+a.min.x)/2,c=(a.max.z+a.min.z)/2;for(let x of[
o.branchesMesh,o.leavesMesh])x.geometry.translate(-i,-a.min.y,-c),x.geometry.scale(1/s,1/s,1/s),x.geometry.computeBoundingSphere();let f=o.branchesMesh.
material,u=o.leavesMesh.material,h=new z.MeshLambertMaterial({map:f.map,color:f.color}),p=new z.MeshLambertMaterial({map:u.map,color:u.color,alphaTest:.5,
side:z.DoubleSide}),d=(o.branchesMesh.geometry.index.count+o.leavesMesh.geometry.index.count)/3;this.models.push({arch:e,tree:o,aspect:r/s,tris:d,bGeo:o.
branchesMesh.geometry,bMat:h,lGeo:o.leavesMesh.geometry,lMat:p})}await this.waitTextures(),this.makeImpostors();for(let e of this.models){let n=new z.InstancedMesh(
e.bGeo,e.bMat,this.CAP0),o=new z.InstancedMesh(e.lGeo,e.lMat,this.CAP0);for(let a of[n,o])a.count=0,a.castShadow=!0,a.receiveShadow=!0,a.frustumCulled=
!1,this.scene.add(a);this.near.push({b:n,l:o})}this.ready=!0}async waitTextures(){let e=[];for(let o of this.models)for(let a of[o.bMat,o.lMat])for(let s of[
"map","normalMap","aoMap"])a[s]&&e.push(a[s]);let n=performance.now();for(;performance.now()-n<8e3&&!e.every(o=>o.image&&(o.image.complete===void 0||o.
image.complete)&&(o.image.width||o.image.naturalWidth));)await new Promise(o=>setTimeout(o,50))}makeImpostors(){let e=this.models.length,n=256,o=new z.WebGLRenderTarget(
n*e,n,{samples:4});o.texture.generateMipmaps=!0,o.texture.minFilter=z.LinearMipmapLinearFilter;let a=new z.Scene;a.add(new z.HemisphereLight("#f2f7ff",
"#6a7552",2.6));let s=new z.DirectionalLight("#fff4e0",2.4);s.position.set(.4,1,1.2),a.add(s);let r=this.renderer,i=r.getClearColor(new z.Color),c=r.getClearAlpha(),
f=r.toneMapping;r.setRenderTarget(o),r.setClearColor(0,0),r.clear(),this.models.forEach((m,g)=>{let M=new z.Group;M.add(new z.Mesh(m.bGeo,m.bMat),new z.Mesh(
m.lGeo,m.lMat)),a.add(M);let k=Math.max(.5,m.aspect/2)*1.04,L=new z.OrthographicCamera(-k,k,1.02,-.02,-10,10);L.position.set(0,0,3),L.lookAt(0,0,0),m.
impW=k*2,m.impH=1.04,r.setViewport(g*n,0,n,n),r.setScissor(g*n,0,n,n),r.setScissorTest(!0),r.render(a,L),a.remove(M)}),r.setScissorTest(!1),r.setRenderTarget(
null),r.setClearColor(i,c),r.toneMapping=f,r.setViewport(0,0,r.domElement.width/r.getPixelRatio(),r.domElement.height/r.getPixelRatio());let u=new z.PlaneGeometry(
1,1);u.translate(0,.5,0);let h=u.clone();h.rotateY(Math.PI/2);let p=bn([u,h]),d=new z.InstancedBufferAttribute(new Float32Array(this.CAP1),1);p.setAttribute(
"aArch",d);let x=new z.MeshLambertMaterial({map:o.texture,alphaTest:.42,side:z.DoubleSide,color:new z.Color(1.55,1.6,1.5)});x.onBeforeCompile=m=>{m.vertexShader=
`attribute float aArch;
`+m.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
 vMapUv.x = (vMapUv.x + aArch) / ${e}.0;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);")};let w=new z.InstancedMesh(
p,x,this.CAP1);w.count=0,w.frustumCulled=!1,w.castShadow=!0,w.receiveShadow=!1,w.customDepthMaterial=new z.MeshDepthMaterial({depthPacking:z.RGBADepthPacking,
map:o.texture,alphaTest:.42}),w.customDepthMaterial.onBeforeCompile=x.onBeforeCompile,this.scene.add(w),this.imp=w,this.impArch=d,this.atlas=o}plantInPolygons(e,n,o=4,a="\
ilustrasi",s=null){if(!e.length)return this.n=0,0;let r=1e18,i=1e18,c=-1e18,f=-1e18;for(let D of e)for(let B of D.rings)for(let[j,R]of B)j<r&&(r=j),R<
i&&(i=R),j>c&&(c=j),R>f&&(f=R);let u=Math.ceil((c-r)/o),h=Math.ceil((f-i)/o),p=document.createElement("canvas");p.width=u,p.height=h;let d=p.getContext(
"2d");d.fillStyle="#fff";for(let D of e){d.beginPath();for(let B of D.rings)B.forEach(([j,R],_)=>{let I=(j-r)/o,tt=(f-R)/o;_?d.lineTo(I,tt):d.moveTo(I,
tt)});d.fill("evenodd")}if(s){d.globalCompositeOperation="destination-out",d.lineCap="round",d.lineJoin="round";for(let D of s){d.lineWidth=(D.w+4)/o,
d.beginPath();for(let B=0;B<D.P.length;B+=2){let j=(D.P[B]-r)/o,R=(f-D.P[B+1])/o;B?d.lineTo(j,R):d.moveTo(j,R)}d.stroke()}d.globalCompositeOperation="\
source-over"}let x=d.getImageData(0,0,u,h).data,w=0;for(let D=3;D<x.length;D+=4)x[D]>127&&w++;let m=new Float32Array(w*6),g=Et.reduce((D,B)=>D+B.w,0),
M=0,k=0;for(let D=0;D<h;D++)for(let B=0;B<u;B++,k++){if(x[k*4+3]<=127)continue;let j=$t(k*7+1),R=$t(k*7+2),_=$t(k*7+3),I=$t(k*7+4),tt=$t(k*7+5),rt=r+(B+
.5+(j-.5)*.35)*o,wt=f-(D+.5+(R-.5)*.35)*o,[At,Zt]=n(rt,wt),ct=0,Ot=_*g;for(;ct<Et.length-1&&Ot>Et[ct].w;)Ot-=Et[ct].w,ct++;let te=Et[ct].key==="semak"?
.8+I*2.2:2+Math.pow(I,1.6)*11;m[M++]=At,m[M++]=Zt,m[M++]=te,m[M++]=ct,m[M++]=tt*Math.PI*2,m[M++]=j}this.data=m,this.n=w,this.label=a,this.spacing=o;let L=64,
S=1e18,T=1e18,P=-1e18,l=-1e18;for(let D=0;D<w;D++){let B=m[D*6],j=m[D*6+1];B<S&&(S=B),j<T&&(T=j),B>P&&(P=B),j>l&&(l=j)}let E=Math.floor((P-S)/L)+1,v=Math.
floor((l-T)/L)+1,H=new Uint32Array(E*v+1),C=new Uint32Array(w);for(let D=0;D<w;D++){let B=Math.floor((m[D*6+1]-T)/L)*E+Math.floor((m[D*6]-S)/L);C[D]=B,
H[B+1]++}for(let D=0;D<E*v;D++)H[D+1]+=H[D];let G=new Uint32Array(w),W=H.slice(0,E*v);for(let D=0;D<w;D++)G[W[C[D]]++]=D;return this.bins={B:L,bx0:S,bz0:T,
nbx:E,nbz:v,start:H,idx:G},this.last.set(1e9,0,0),w}setVisible(e){if(this.visible=e,!!this.ready){this.imp.visible=e;for(let n of this.near)n.b.visible=
e,n.l.visible=e}}update(e,n,o=!1){if(!this.ready||!this.n||!this.visible||!o&&e.distanceToSquared(this.last)<4)return;this.last.copy(e);let a=this.data,
s=this.bins,r=this.hAt,i=Math.max(0,e.y-r(e.x,e.z)),c=n?Math.max(0,this.R0-i*.6):this.R0,f=this.R1+i*1.5,u=new z.Matrix4,h=new z.Quaternion,p=new z.Vector3,
d=new z.Vector3,x=new z.Vector3(0,1,0),w=this.near.map(()=>0),m=0,g=Math.max(0,Math.floor((e.x-f-s.bx0)/s.B)),M=Math.min(s.nbx-1,Math.floor((e.x+f-s.bx0)/
s.B)),k=Math.max(0,Math.floor((e.z-f-s.bz0)/s.B)),L=Math.min(s.nbz-1,Math.floor((e.z+f-s.bz0)/s.B)),S=f*.45;for(let T=k;T<=L;T++)for(let P=g;P<=M;P++){
let l=T*s.nbx+P;for(let E=s.start[l];E<s.start[l+1];E++){let v=s.idx[E],H=v*6,C=a[H],G=a[H+1],W=C-e.x,D=G-e.z,B=Math.sqrt(W*W+D*D);if(B>f||B>S&&a[H+5]<
(B-S)/(f-S)*.7)continue;let j=a[H+2],R=a[H+3]|0,_=r(C,G)-.05;if(h.setFromAxisAngle(x,a[H+4]),p.set(C,_,G),B<c&&w[R]<this.lim0){d.set(j,j,j),u.compose(
p,h,d);let I=this.near[R];I.b.setMatrixAt(w[R],u),I.l.setMatrixAt(w[R],u),w[R]++}else if(m<this.lim1){let I=this.models[R];d.set(j*I.impW,j*I.impH,j*I.
impW),u.compose(p,h,d),this.imp.setMatrixAt(m,u),this.impArch.array[m]=R,m++}}}this.near.forEach((T,P)=>{T.b.count=T.l.count=w[P],T.b.instanceMatrix.needsUpdate=
T.l.instanceMatrix.needsUpdate=!0}),this.imp.count=m,this.imp.instanceMatrix.needsUpdate=!0,this.impArch.needsUpdate=!0,this.stats={near:w.reduce((T,P)=>T+
P,0),imp:m}}tick(){}collide(e,n){if(!this.n||!this.visible)return[e,n];let o=this.bins,a=this.data,s=Math.floor((e-o.bx0)/o.B),r=Math.floor((n-o.bz0)/
o.B);for(let i=r-1;i<=r+1;i++)for(let c=s-1;c<=s+1;c++){if(c<0||i<0||c>=o.nbx||i>=o.nbz)continue;let f=i*o.nbx+c;for(let u=o.start[f];u<o.start[f+1];u++){
let h=o.idx[u]*6;if(a[h+2]<2.5)continue;let p=.25+a[h+2]*.02,d=e-a[h],x=n-a[h+1],w=Math.hypot(d,x);w<p&&w>1e-4&&(e=a[h]+d/w*p,n=a[h+1]+x/w*p)}}return[
e,n]}};function bn(t){let e=[],n=[],o=[],a=[],s=0;for(let i of t){let c=i.attributes.position,f=i.attributes.normal,u=i.attributes.uv;for(let h=0;h<c.
count;h++)e.push(c.getX(h),c.getY(h),c.getZ(h)),n.push(f.getX(h),f.getY(h),f.getZ(h)),o.push(u.getX(h),u.getY(h));for(let h=0;h<i.index.count;h++)a.push(
i.index.getX(h)+s);s+=c.count}let r=new z.BufferGeometry;return r.setAttribute("position",new z.Float32BufferAttribute(e,3)),r.setAttribute("normal",new z.Float32BufferAttribute(
n,3)),r.setAttribute("uv",new z.Float32BufferAttribute(o,2)),r.setIndex(a),r}import{fromCustomClient as yn,BaseClient as wn,BaseResponse as xn}from"geotiff";import{parseShp as Mn,parseDbf as En}from"shpjs";import vn from"proj4";
var kn="832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com",vt="3D Maker Prediction",Tn="https://www.googleapis.com/auth/drive.r\
eadonly",re="https://www.googleapis.com/drive/v3",_t="application/vnd.google-apps.folder",Sn="+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs",J={token:null,
exp:0,headers:{},client:null,user:null,onExpired:null};function De(){return new Promise((t,e)=>{if(window.google&&google.accounts&&google.accounts.oauth2)
return t();let n=document.createElement("script");n.src="https://accounts.google.com/gsi/client",n.async=!0,n.onload=()=>t(),n.onerror=()=>e(new Error(
"Layanan login Google tidak bisa dimuat (cek internet)")),document.head.appendChild(n)})}async function Pe(){try{await De()}catch{}}function Ut(t=""){
return new Promise(async(e,n)=>{try{await De()}catch(o){return n(o)}J.client||(J.client=google.accounts.oauth2.initTokenClient({client_id:kn,scope:Tn,
callback:()=>{}})),J.client.callback=o=>{if(o.error)return n(new Error(o.error_description||o.error));J.token=o.access_token,J.exp=Date.now()+(Number(
o.expires_in||3600)-60)*1e3,J.headers.Authorization="Bearer "+o.access_token,e(o)},J.client.error_callback=o=>n(new Error(o&&o.type==="popup_closed"?"\
Jendela login ditutup":o&&(o.message||o.type)||"Login gagal")),J.client.requestAccessToken({prompt:t})})}function ie(){J.onExpired&&J.onExpired()}async function ze(t,e={}){let n=new URL(re+t);for(let[a,s]of Object.entries(e))s!=null&&n.searchParams.set(a,
s);let o=await fetch(n,{headers:J.headers});if(o.status===401)throw ie(),new Error("Sesi login habis");if(!o.ok){let a=o.status+"";try{a=(await o.json()).
error.message}catch{}throw new Error("Drive: "+a)}return o.json()}async function Le(){let t=await ze("/about",{fields:"user(displayName,emailAddress)"});
return J.user=t.user,t.user}async function Ce(t){let e=[],n;do{let o=await ze("/files",{q:t,pageToken:n,pageSize:1e3,supportsAllDrives:!0,includeItemsFromAllDrives:!0,
fields:"nextPageToken,files(id,name,mimeType,size,modifiedTime)"});e.push(...o.files),n=o.nextPageToken}while(n);return e}var Dt=t=>Ce(`'${t}' in pare\
nts and trashed=false`);async function ce(t){let e=await fetch(`${re}/files/${t.id}?alt=media&supportsAllDrives=true`,{headers:J.headers});if(e.status===
401)throw ie(),new Error("Sesi login habis");if(!e.ok)throw new Error(`Gagal mengunduh ${t.name} (${e.status})`);return e.arrayBuffer()}var Rn=/^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
async function le(){let t=await Ce(`name='${vt}' and mimeType='${_t}' and trashed=false`);if(!t.length)throw new Error(`Folder "${vt}" tidak ditemukan\
 di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);let e=null;for(let n of t){let o=await Dt(n.id),a=o.filter(s=>s.mimeType===_t&&Rn.
test(s.name));a.length&&(!e||a.length>e.sites.length)&&(e={root:n,kids:o,sites:a})}if(!e)throw new Error(`Folder "${vt}" ditemukan, tapi tidak berisi \
folder site (BMO1, BMO2, GMO, LMO, SMO).`);return e.sites.sort((n,o)=>n.name.localeCompare(o.name)),e}async function Be(t){let e=(await Dt(t.id)).filter(
o=>o.mimeType===_t),n={};return await Promise.all(e.map(async o=>{n[o.name]=(await Dt(o.id)).filter(a=>a.mimeType!==_t)})),n}var ae=class extends xn{constructor(e,n){
super(),this.r=e,this.cr=n}get status(){return this.r.status}getHeader(e){let n=e.toLowerCase(),o=this.r.headers.get(n);return n==="content-range"?o||
this.cr:n==="content-type"?o||"application/octet-stream":o||void 0}async getData(){return this.r.arrayBuffer()}},se=class extends wn{constructor(e){super(
`${re}/files/${e.id}?alt=media&supportsAllDrives=true`),this.size=Number(e.size||0)}async request({headers:e={},signal:n}={}){let o=await fetch(this.url,
{headers:{...e,...J.headers},signal:n});o.status===401&&ie();let a,s=/bytes=(\d+)-(\d+)/.exec(e.Range||e.range||"");return s&&o.status===206&&this.size&&
(a=`bytes ${s[1]}-${Math.min(+s[2],this.size-1)}/${this.size}`),new ae(o,a)}};function de(t){return yn(new se(t),{blockSize:128*1024,cacheSize:300})}function Wt(t){
let e={};for(let n of t){let o=/^(.*)\.(shp|dbf|prj|cpg)$/i.exec(n.name);o&&((e[o[1]]=e[o[1]]||{})[o[2].toLowerCase()]=n)}return Object.entries(e).filter(
([,n])=>n.shp).map(([n,o])=>({base:n,...o}))}function Hn(t){if(!t)return null;let e=t.toUpperCase();if(e.includes("PROJCS")&&/UTM[_ ]ZONE[_ ]50N|ZONE 50N/.
test(e))return null;try{let n=vn(t,Sn);return o=>n.forward(o)}catch{return null}}function $e(t,e){let n=o=>typeof o[0]=="number"?e(o):o.map(n);return{
...t,coordinates:n(t.coordinates)}}var An=t=>{let e=!0,n=o=>{typeof o[0]=="number"?Math.abs(o[0])<1e8&&Math.abs(o[1])<1e8||(e=!1):o.forEach(n)};return n(
t.coordinates),e};async function Kt(t,e=ce){let[n,o,a,s]=await Promise.all([t.shp,t.dbf,t.prj,t.cpg].map(h=>h?e(h):null)),r=a?new TextDecoder().decode(
a):null,i=Mn(n),c=o?En(o,s?new TextDecoder().decode(s):void 0):[],f=Hn(r),u=[];return i.forEach((h,p)=>{if(!h||!h.coordinates)return;let d={type:h.type,
coordinates:h.coordinates};d=$e(d,x=>[x[0],x[1]]),f&&(d=$e(d,f)),An(d)&&u.push({geometry:d,properties:c[p]||{}})}),{name:t.base,feats:u,crsNote:r?f?"d\
iubah ke UTM 50N":"UTM 50N":"tanpa .prj (dianggap UTM 50N)"}}function je(t){let e=/^(\d{4})_(\d{4})/.exec(t);if(e)return{key:e[1]+"-"+e[2],label:`${e[1]}\
\u2013${e[2]}`,sort:+e[2]*100+12};if(e=/^(\d{2})(\d{2})[_\s-]/.exec(t),e&&+e[2]>=1&&+e[2]<=12){let n=2e3+ +e[1];return{key:e[1]+e[2],label:`${["Jan","\
Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][+e[2]-1]} ${n}`,sort:n*100+ +e[2]}}return{key:t,label:t,sort:0}}var Ke="v03.3",$=t=>document.getElementById(t),U=(t,e,n)=>Math.max(e,Math.min(n,t)),F=(t,e=1)=>Number(t).toLocaleString("id-ID",{minimumFractionDigits:e,
maximumFractionDigits:e}),at=[62,74,60],ot=25;async function ye(t){return we(await $n(t),t.name,t.size)}async function we(t,e,n){let o=await t.getImageCount(),
a=[];for(let m=0;m<o;m++)a.push(await t.getImage(m));let s=a[0],r=(m,g)=>{try{return m.fileDirectory.getValue(g)}catch{return}},[i,c]=s.getOrigin(),[f,
u]=s.getResolution(),h=s.getWidth(),p=s.getHeight(),d={minx:i,maxy:c,maxx:i+h*f,miny:c+p*u},x=a.filter(m=>!((r(m,"NewSubfileType")||0)&4)).map(m=>({im:m,
w:m.getWidth(),h:m.getHeight(),res:f*h/m.getWidth()})).sort((m,g)=>m.res-g.res),w=s.getGeoKeys()||{};return{name:e,size:n,bounds:d,res:f,W:h,H:p,levels:x,
spp:s.getSamplesPerPixel(),nodata:s.getGDALNoData(),epsg:w.ProjectedCSTypeGeoKey||w.GeographicTypeGeoKey||null}}function qe(t,e){let n=t.levels[0];for(let o of t.
levels)o.res<=e*1.01&&(n=o);return n}function Ve(t,e,n,o,a,s,r){let i=t.bounds,c=Math.floor((n-i.minx)/e.res)-r,f=Math.ceil((a-i.minx)/e.res)+r,u=Math.
floor((i.maxy-s)/e.res)-r,h=Math.ceil((i.maxy-o)/e.res)+r;return{c0:c,r0:u,c1:f,r1:h,cc0:U(c,0,e.w),cr0:U(u,0,e.h),cc1:U(f,0,e.w),cr1:U(h,0,e.h)}}function Ie(t){
return{...t,kind:"file",async heights(e,n,o,a,s,r){let i=(o-e)/(s-1),c=(a-n)/(r-1),f=qe(t,Math.min(i,c)),u=Ve(t,f,e,n,o,a,2),h=new Float32Array(s*r),p=new Uint8Array(
s*r);if(u.cc1<=u.cc0||u.cr1<=u.cr0)return{h,ok:p};let d=await f.im.readRasters({window:[u.cc0,u.cr0,u.cc1,u.cr1],interleave:!0,samples:[0]}),x=u.cc1-u.
cc0,w=u.cr1-u.cr0,m=t.nodata,g=M=>M===m||M!==M||M<-1e3||M>9e3;for(let M=0;M<r;M++){let k=a-M*c,L=(t.bounds.maxy-k)/f.res-.5-u.cr0;for(let S=0;S<s;S++){
let T=e+S*i,P=(T-t.bounds.minx)/f.res-.5-u.cc0,l=U(Math.floor(P),0,x-2),E=U(Math.floor(L),0,w-2),v=U(P-l,0,1),H=U(L-E,0,1),C=E*x+l,G=d[C],W=d[C+1],D=d[C+
x],B=d[C+x+1],j=M*s+S;if(!(P<-.5||L<-.5||P>x-.5||L>w-.5))if(!g(G)&&!g(W)&&!g(D)&&!g(B))h[j]=(G*(1-v)+W*v)*(1-H)+(D*(1-v)+B*v)*H,p[j]=1;else{let R=[[G,
(1-v)*(1-H)],[W,v*(1-H)],[D,(1-v)*H],[B,v*H]].filter(_=>!g(_[0])).sort((_,I)=>I[1]-_[1]);R.length&&R[0][1]>.2&&(h[j]=R[0][0],p[j]=1)}}}return{h,ok:p}}}}
function Ge(t){return{...t,kind:"file",async image(e,n,o,a,s,r){let i=qe(t,Math.min((o-e)/s,(a-n)/r)),c=Ve(t,i,e,n,o,a,1),f=document.createElement("ca\
nvas");f.width=s,f.height=r;let u=f.getContext("2d");if(u.fillStyle=`rgb(${at})`,u.fillRect(0,0,s,r),c.cc1<=c.cc0||c.cr1<=c.cr0)return f;let h=await i.
im.readRGB({window:[c.cc0,c.cr0,c.cc1,c.cr1],interleave:!0}),p=c.cc1-c.cc0,d=c.cr1-c.cr0,x=document.createElement("canvas");x.width=p,x.height=d;let w=x.
getContext("2d"),m=w.createImageData(p,d),g=m.data;for(let T=0,P=0;T<p*d;T++,P+=3){let l=h[P],E=h[P+1],v=h[P+2];l+E+v<14?(g[T*4]=at[0],g[T*4+1]=at[1],
g[T*4+2]=at[2]):(g[T*4]=l,g[T*4+1]=E,g[T*4+2]=v),g[T*4+3]=255}w.putImageData(m,0,0);let M=(e-t.bounds.minx)/i.res-c.cc0,k=(t.bounds.maxy-a)/i.res-c.cr0,
L=(o-e)/i.res,S=(a-n)/i.res;return u.imageSmoothingQuality="high",u.drawImage(x,M,k,L,S,0,0,s,r),f}}}function mt(t,e){let n=t*374761393+e*668265263|0;
return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function Je(t,e){let n=Math.floor(t),o=Math.floor(e),a=t-n,s=e-o,r=a*a*(3-2*a),i=s*s*(3-2*s);
return(mt(n,o)*(1-r)+mt(n+1,o)*r)*(1-i)+(mt(n,o+1)*(1-r)+mt(n+1,o+1)*r)*i}function Pt(t,e,n=4){let o=0,a=.5,s=1;for(let r=0;r<n;r++)o+=a*Je(t*s,e*s),s*=
2.03,a*=.5;return o}function Dn(){let o=[];for(let p=0;p<16;p++)o.push([500300+mt(p,1)*2600,100300+mt(p,2)*2600,160+mt(p,3)*260]);let a=(p,d,x=200)=>o.
some(([w,m,g])=>Math.hypot(p-w,d-m)<g+x),s=(p,d)=>a(p,d,0),r=[501700,101500],i=(p,d)=>{let x=(p-5e5)/1100,w=(d-1e5)/1100,m=150*Pt(x,w)+55*Math.pow(1-Math.
abs(Pt(x*2.1+3,w*2.1,3)*2-1),2)+8*Pt((p-5e5)/120,(d-1e5)/120,3),g=Math.hypot(p-r[0],d-r[1]);if(g<520){let M=Math.pow(1-g/520,1.1)*85;m-=M;let k=Math.floor(
m/8)*8;m=k+(m-k)*.12}return m},c={kind:"demo",name:"DUMMY_DTM (prosedural)",bounds:{minx:5e5,miny:1e5,maxx:503200,maxy:103200},res:1,epsg:32650,nodata:-9999,
spp:1,async heights(p,d,x,w,m,g){let M=new Float32Array(m*g),k=new Uint8Array(m*g),L=(x-p)/(m-1),S=(w-d)/(g-1);for(let T=0;T<g;T++)for(let P=0;P<m;P++){
let l=p+P*L,E=w-T*S;a(l,E)&&(M[T*m+P]=i(l,E),k[T*m+P]=1)}return{h:M,ok:k}}},f={kind:"demo",name:"DUMMY_Ortho (prosedural)",bounds:c.bounds,res:.5,spp:3,
async image(p,d,x,w,m,g){let M=document.createElement("canvas");M.width=m,M.height=g;let k=M.getContext("2d"),L=k.createImageData(m,g),S=L.data,T=(x-p)/
m,P=(w-d)/g;for(let l=0;l<g;l++)for(let E=0;E<m;E++){let v=p+(E+.5)*T,H=w-(l+.5)*P,C=(l*m+E)*4;if(!a(v,H)){S[C]=at[0],S[C+1]=at[1],S[C+2]=at[2],S[C+3]=
255;continue}let G=Pt(v/60,H/60,3),W=Je(v/1.5,H/1.5),D=U((Pt(v/400+7,H/400)-.5)*5+(Math.hypot(v-r[0],H-r[1])<560?1:0),0,1),B=[38+45*G+18*W,78+55*G+20*
W,34+22*G+10*W],j=[150+40*W,128+34*W,102+28*W];for(let R=0;R<3;R++)S[C+R]=B[R]*(1-D)+j[R]*D;S[C+3]=255}return k.putImageData(L,0,0),M}},u=(p,d,x)=>{let w=[];
for(let m=0;m<=48;m++)w.push([p+x*Math.cos(m/48*2*Math.PI),d+x*Math.sin(m/48*2*Math.PI)]);return w},h={name:"DUMMY_batas",features:[...o.map(([p,d,x])=>({
jenis:"jamrek",rings:[u(p,d,x)]}))]};return{dtm:c,ortho:f,batas:h,jam:s}}var nt=new y.WebGLRenderer({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});
nt.setPixelRatio(Math.min(devicePixelRatio,1.5));nt.setSize(innerWidth,innerHeight);nt.toneMapping=y.ACESFilmicToneMapping;nt.toneMappingExposure=1;nt.
shadowMap.enabled=!0;nt.shadowMap.type=y.PCFSoftShadowMap;document.body.prepend(nt.domElement);var Q=new y.Scene,ke=new y.Color("#c9dbe3");Q.fog=new y.Fog(
ke,700,3800);Q.background=ke;var Z=new y.PerspectiveCamera(65,innerWidth/innerHeight,.1,12e3);Z.rotation.order="YXZ";var Ye=nt.capabilities.getMaxAnisotropy(),
Pn=(()=>{let e=document.createElement("canvas");e.width=e.height=512;let n=e.getContext("2d"),o=n.createImageData(512,512),a=(r,i,c)=>{let f=Math.floor(
r),u=Math.floor(i),h=r-f,p=i-u,d=h*h*(3-2*h),x=p*p*(3-2*p),w=(m,g)=>mt((m%c+c)%c,(g%c+c)%c);return(w(f,u)*(1-d)+w(f+1,u)*d)*(1-x)+(w(f,u+1)*(1-d)+w(f+
1,u+1)*d)*x};for(let r=0;r<512;r++)for(let i=0;i<512;i++){let c=0,f=.5,u=8;for(let x=0;x<5;x++)c+=f*a(i/512*u,r/512*u,u),u*=2,f*=.5;let h=mt(i,r)*.25,
p=U(.35+c*.55+h,0,1)*255,d=(r*512+i)*4;o.data[d]=p,o.data[d+1]=p,o.data[d+2]=p,o.data[d+3]=255}n.putImageData(o,0,0);let s=new y.CanvasTexture(e);return s.
wrapS=s.wrapT=y.RepeatWrapping,s.anisotropy=8,s})();function xe(t){return t.onBeforeCompile=e=>{e.uniforms.detailMap={value:Pn},e.vertexShader=`varyin\
g vec3 vWPos;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform sampler2D detailMap; varying vec3 vWPos;
`+e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`)},t}{let t=new y.SphereGeometry(9e3,32,16),e=new y.ShaderMaterial({side:y.BackSide,
depthWrite:!1,fog:!1,uniforms:{top:{value:new y.Color("#4f8fcc")},hor:{value:ke},sun:{value:new y.Vector3(.45,.62,.35).normalize()}},vertexShader:"var\
ying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 top; unifo\
rm vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); f\
loat s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}"}),n=new y.Mesh(t,e);n.
renderOrder=-1,Q.add(n),Q.userData.sky=n}Q.add(new y.HemisphereLight("#eaf4ff","#5c5240",1.3));var Y=new y.DirectionalLight("#fff1d6",2.1);Y.castShadow=
!0;Y.shadow.mapSize.set(2048,2048);Y.shadow.bias=-4e-4;Y.shadow.normalBias=.6;Object.assign(Y.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,
far:900});var zn=new y.Vector3(.45,.62,.35).normalize();Q.add(Y,Y.target);var A=null,q=null,K={base:null,tiles:new Map,active:[],queue:0,loaded:0},yt=(t,e)=>[
t-A.cx,A.cy-e],Rt=(t,e)=>[t+A.cx,A.cy-e],O=256,kt=[{dist:260,seg:128,tex:512},{dist:900,seg:64,tex:256},{dist:2800,seg:32,tex:128}];function Ln(t,e,n,o){
let a=Float32Array.from(t),s=Uint8Array.from(e),r=0;for(let i=0;i<e.length;i++)r|=e[i];if(!r)return a;for(let i=0;i<400;i++){let c=0,f=Float32Array.from(
a),u=Uint8Array.from(s);for(let h=0;h<o;h++)for(let p=0;p<n;p++){let d=h*n+p;if(s[d])continue;let x=0,w=0;p>0&&s[d-1]&&(x+=a[d-1],w++),p<n-1&&s[d+1]&&
(x+=a[d+1],w++),h>0&&s[d-n]&&(x+=a[d-n],w++),h<o-1&&s[d+n]&&(x+=a[d+n],w++),w&&(f[d]=x/w,u[d]=1,c++)}if(a.set(f),s.set(u),!c)break}return a}async function Cn(t){
let e=A.dtm.bounds,n=e.maxx-e.minx,o=e.maxy-e.miny,a=Math.max(8,Math.max(n,o)/420),s=Math.ceil(n/a)+1,r=Math.ceil(o/a)+1;t("Membaca DTM ringkas\u2026");
let{h:i,ok:c}=await A.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,s,r),f=1e9,u=-1e9,h=0;for(let R=0;R<i.length;R++)c[R]&&(h++,i[R]<f&&(f=i[R]),i[R]>u&&(u=
i[R]));if(!h)throw new Error("DTM tidak berisi nilai elevasi yang valid.");let p=Ln(i,c,s,r),d=n/(s-1),x=o/(r-1);t("Membaca foto udara ringkas\u2026");
let w=2048,m=n>=o?w:Math.round(w*n/o),g=n>=o?Math.round(w*o/n):w,M;A.ortho?M=await A.ortho.image(e.minx,e.miny,e.maxx,e.maxy,m,g):M=Bn(p,c,s,r,f,u,m,g);
let k=new Float32Array(s*r*3),L=new Float32Array(s*r*2);for(let R=0;R<r;R++)for(let _=0;_<s;_++){let I=R*s+_,[tt,rt]=yt(e.minx+_*d,e.maxy-R*x);k[I*3]=
tt,k[I*3+1]=p[I]-.4,k[I*3+2]=rt,L[I*2]=_/(s-1),L[I*2+1]=1-R/(r-1)}let S=new Uint32Array((s-1)*(r-1)*6),T=0;for(let R=0;R<r-1;R++)for(let _=0;_<s-1;_++){
let I=R*s+_,tt=I+1,rt=I+s,wt=rt+1;S[T++]=I,S[T++]=rt,S[T++]=tt,S[T++]=tt,S[T++]=rt,S[T++]=wt}let P=new y.BufferGeometry;P.setAttribute("position",new y.BufferAttribute(
k,3)),P.setAttribute("uv",new y.BufferAttribute(L,2)),P.setIndex(new y.BufferAttribute(S,1)),P.computeVertexNormals();let l=new y.CanvasTexture(M);l.colorSpace=
y.SRGBColorSpace,l.anisotropy=Ye;let E=Math.ceil(n/O),v=Math.ceil(o/O),H=new Uint8Array(E*v),C=new y.DataTexture(H,E,v,y.RedFormat,y.UnsignedByteType);
C.magFilter=C.minFilter=y.NearestFilter,C.needsUpdate=!0;let G=new y.MeshStandardMaterial({map:l,roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:3,
polygonOffsetUnits:6});G.onBeforeCompile=R=>{R.uniforms.tileMask={value:C},R.uniforms.tileInfo={value:new y.Vector4(A.cx-e.minx,A.cy-e.miny,E,v)},R.vertexShader=
`varying vec3 vBW;
`+R.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vBW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),R.fragmentShader=`uniform sampler2D tileMask; uniform vec4 tileInfo; varying vec3 vBW;
`+R.fragmentShader.replace("void main() {",`void main() {
      vec2 ti = floor(vec2(vBW.x + tileInfo.x, tileInfo.y - vBW.z) / ${O}.0);
      if (ti.x >= 0.0 && ti.y >= 0.0 && ti.x < tileInfo.z && ti.y < tileInfo.w && texture2D(tileMask, (ti + 0.5) / tileInfo.zw).r > 0.5) discard;`)};let W=new y.Mesh(
P,G);Q.add(W);let D=new y.Mesh(new y.PlaneGeometry(6e4,6e4),new y.MeshStandardMaterial({color:new y.Color(`rgb(${at})`),roughness:1}));D.rotation.x=-Math.
PI/2,D.position.y=f-2,Q.add(D),K.base={nx:s,ny:r,sx:d,sy:x,h:p,ok:c,zmin:f,zmax:u,canvas:M,mesh:W,cellArea:d*x,nOk:h,maskData:H,maskTex:C,ntx:E};let B=Math.
ceil(n/O),j=Math.ceil(o/O);for(let R=0;R<j;R++)for(let _=0;_<B;_++){let I=e.minx+_*O,tt=e.miny+R*O,rt=Math.floor((I-e.minx)/d),wt=Math.ceil((I+O-e.minx)/
d),At=Math.floor((e.maxy-tt-O)/x),Zt=Math.ceil((e.maxy-tt)/x),ct=!1;for(let ne=Math.max(0,At-1);ne<=Math.min(r-1,Zt+1)&&!ct;ne++)for(let oe=Math.max(0,
rt-1);oe<=Math.min(s-1,wt+1);oe++)if(c[ne*s+oe]){ct=!0;break}if(!ct)continue;let[Ot,te]=yt(I+O/2,tt+O/2),ee={key:_+","+R,ti:_,tj:R,e0:I,n0:tt,cx:Ot,cz:te,
lod:-1,want:-1,loading:!1,mesh:null,h:null,seg:0};K.tiles.set(ee.key,ee),K.active.push(ee)}}function Bn(t,e,n,o,a,s,r,i){let c=document.createElement(
"canvas");c.width=r,c.height=i;let f=c.getContext("2d"),u=document.createElement("canvas");u.width=n,u.height=o;let h=u.getContext("2d"),p=h.createImageData(
n,o);for(let d=0;d<o;d++)for(let x=0;x<n;x++){let w=d*n+x,m=w*4;if(!e[w]){p.data[m]=at[0],p.data[m+1]=at[1],p.data[m+2]=at[2],p.data[m+3]=255;continue}
let g=(t[w]-a)/Math.max(1,s-a),M=t[Math.min(w+1,t.length-1)]-t[Math.max(w-1,0)],k=t[Math.min(w+n,t.length-1)]-t[Math.max(w-n,0)],L=U(.8-(M-k)*.02,.4,1.2);
p.data[m]=(110+90*g)*L,p.data[m+1]=(140+40*(1-g))*L,p.data[m+2]=(80+30*g)*L,p.data[m+3]=255}return h.putImageData(p,0,0),f.imageSmoothingEnabled=!0,f.
drawImage(u,0,0,r,i),c}function Xe(t,e){let n=K.base,o=A.dtm.bounds,a=U((t-o.minx)/n.sx,0,n.nx-1.001),s=U((o.maxy-e)/n.sy,0,n.ny-1.001),r=a|0,i=s|0,c=a-
r,f=s-i,u=i*n.nx+r;return(n.h[u]*(1-c)+n.h[u+1]*c)*(1-f)+(n.h[u+n.nx]*(1-c)+n.h[u+n.nx+1]*c)*f}function jn(t,e){let n=A.dtm.bounds,o=K.tiles.get(Math.
floor((t-n.minx)/O)+","+Math.floor((e-n.miny)/O));if(o&&o.h){let a=o.seg,s=O/a,r=a+1,i=U((t-o.e0)/s,0,a-1e-4),c=U((o.n0+O-e)/s,0,a-1e-4),f=i|0,u=c|0,h=i-
f,p=c-u,d=u*r+f;return(o.h[d]*(1-h)+o.h[d+1]*h)*(1-p)+(o.h[d+r]*(1-h)+o.h[d+r+1]*h)*p}return Xe(t,e)}var et=(t,e)=>{let[n,o]=Rt(t,e);return jn(n,o)};function Jt(t,e){
let o=(et(t+2,e)-et(t-2,e))/4,a=(et(t,e+2)-et(t,e-2))/4;return Math.atan(Math.hypot(o,a))*180/Math.PI}function Yt(t,e){let n=K.base,o=A.dtm.bounds,a=Math.
round((t-o.minx)/n.sx),s=Math.round((o.maxy-e)/n.sy);return a>=0&&s>=0&&a<n.nx&&s<n.ny&&!!n.ok[s*n.nx+a]}var Qe=xe(new y.MeshStandardMaterial({color:"\
#b9a37f",roughness:1,side:y.DoubleSide,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));function Ze(t){let e=A.dtm.bounds,n=new Map,o=[];
t.forEach((a,s)=>{let r=a.coords,i=[];for(let u=0;u<r.length-1;u++){let[h,p]=r[u],[d,x]=r[u+1],w=Math.max(1,Math.ceil(Math.hypot(d-h,x-p)/2));for(let m=0;m<
w;m++)i.push(h+(d-h)*m/w,p+(x-p)*m/w)}let c=r[r.length-1];i.push(c[0],c[1]);let f=new Float64Array(i);o.push({P:f,w:a.width||7});for(let u=0;u<f.length;u+=
2){let h=Math.floor((f[u]-e.minx)/O)+","+Math.floor((f[u+1]-e.miny)/O),p=n.get(h);p||(p=new Set,n.set(h,p)),p.add(s)}}),A.roads=o,A.roadBins=n}function In(t,e,n){
let o=A.roadBins&&A.roadBins.get(t.key);if(!o)return null;let a=O/n,s=n+1,r=t.e0,i=t.n0,c=2,f=(m,g)=>{let M=U((m-r)/a,0,n-1e-4),k=U((i+O-g)/a,0,n-1e-4),
L=M|0,S=k|0,T=M-L,P=k-S,l=S*s+L;return(e[l]*(1-T)+e[l+1]*T)*(1-P)+(e[l+s]*(1-T)+e[l+s+1]*T)*P},u=[],h=[],p=[];for(let m of o){let{P:g,w:M}=A.roads[m],
k=[],L=()=>{if(k.length>=2){let S=u.length/3,T=0,P=null;for(let l=0;l<k.length;l++){let E=f(k[l][0],k[l][1]),v=l&&Math.abs(E-P)>.6*Math.max(1,Math.hypot(
k[l][0]-k[l-1][0],k[l][1]-k[l-1][1]));P=E;let[H,C]=k[l],[G,W]=k[Math.max(0,l-1)],[D,B]=k[Math.min(k.length-1,l+1)],j=D-G,R=B-W,_=Math.hypot(j,R)||1;j/=
_,R/=_,l&&(T+=Math.hypot(H-k[l-1][0],C-k[l-1][1]));for(let I of[1,-1]){let tt=H-R*M/2*I,rt=C+j*M/2*I,[wt,At]=yt(tt,rt);u.push(wt,E+.12,At),h.push(I>0?
0:1,T/M)}if(l&&!v){let I=S+(l-1)*2;p.push(I,I+1,I+2,I+1,I+3,I+2)}}}k=[]};for(let S=0;S<g.length;S+=2){let T=g[S],P=g[S+1];T>=r-c&&T<=r+O+c&&P>=i-c&&P<=
i+O+c?k.push([T,P]):k.length&&(k.push([T,P]),L())}L()}if(!p.length)return null;let d=new y.BufferGeometry;d.setAttribute("position",new y.Float32BufferAttribute(
u,3)),d.setAttribute("uv",new y.Float32BufferAttribute(h,2));let x=new Float32Array(u.length);for(let m=1;m<x.length;m+=3)x[m]=1;d.setAttribute("norma\
l",new y.BufferAttribute(x,3)),d.setIndex(p);let w=new y.Mesh(d,Qe);return w.receiveShadow=!0,w.renderOrder=1,w}function Me(t){Q.remove(t),t.traverse(
e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material!==Qe&&(e.material.map&&e.material.map.dispose(),e.material.dispose())})}async function Gn(t,e){
let n=kt[e],o=n.seg,a=o+1,s=t.e0,r=t.n0,[i,c]=await Promise.all([A.dtm.heights(s,r,s+O,r+O,a,a),A.ortho?A.ortho.image(s,r,s+O,r+O,n.tex,n.tex):null]),
f=i.h;for(let l=0;l<a;l++)for(let E=0;E<a;E++){let v=l*a+E;i.ok[v]||(f[v]=Xe(s+E*O/o,r+O-l*O/o)-.3)}let u=a*a+4*a,h=new Float32Array(u*3),p=new Float32Array(
u*2),d=A.ortho?null:new Float32Array(u*3),x=O/o,w=(l,E,v,H)=>{let[C,G]=yt(s+E*x,r+O-v*x);h[l*3]=C,h[l*3+1]=H,h[l*3+2]=G,p[l*2]=E/o,p[l*2+1]=1-v/o};for(let l=0;l<
a;l++)for(let E=0;E<a;E++)w(l*a+E,E,l,f[l*a+E]);let m=[];for(let l=0;l<a;l++)m.push([l,0]);for(let l=0;l<a;l++)m.push([o,l]);for(let l=o;l>=0;l--)m.push(
[l,o]);for(let l=o;l>=0;l--)m.push([0,l]);let g=[];for(let l=0;l<o;l++)for(let E=0;E<o;E++){let v=l*a+E,H=v+1,C=v+a,G=C+1;g.push(v,C,H,H,C,G)}let M=a*
a,k=[];for(let l=0;l<m.length&&M<u;l++){let[E,v]=m[l];w(M,E,v,f[v*a+E]-6),k.push([v*a+E,M]),M++}for(let l=0;l<k.length-1;l++){let[E,v]=k[l],[H,C]=k[l+
1];g.push(E,v,H,H,v,C)}let L=new y.BufferGeometry;L.setAttribute("position",new y.BufferAttribute(h.subarray(0,M*3),3)),L.setAttribute("uv",new y.BufferAttribute(
p.subarray(0,M*2),2)),L.setIndex(g);let S=new Float32Array(M*3);for(let l=0;l<a;l++)for(let E=0;E<a;E++){let v=f[l*a+Math.max(0,E-1)],H=f[l*a+Math.min(
o,E+1)],C=f[Math.max(0,l-1)*a+E],G=f[Math.min(o,l+1)*a+E],W=(H-v)/(((E>0)+(E<o))*x),D=(G-C)/(((l>0)+(l<o))*x),B=Math.hypot(W,1,D),j=(l*a+E)*3;S[j]=-W/
B,S[j+1]=1/B,S[j+2]=-D/B}for(let[l,E]of k)S[E*3]=S[l*3],S[E*3+1]=S[l*3+1],S[E*3+2]=S[l*3+2];L.setAttribute("normal",new y.BufferAttribute(S,3));let T;
if(c){let l=new y.CanvasTexture(c);l.colorSpace=y.SRGBColorSpace,l.anisotropy=Ye,l.wrapS=l.wrapT=y.ClampToEdgeWrapping,T=xe(new y.MeshStandardMaterial(
{map:l,roughness:1,metalness:0}))}else{let l=K.base,E=new y.Color,v=new Float32Array(M*3);for(let H=0;H<M;H++){let C=(h[H*3+1]-l.zmin)/Math.max(1,l.zmax-
l.zmin);E.setRGB(.43+.35*C,.55-.15*C,.31+.1*C,y.SRGBColorSpace),v[H*3]=E.r,v[H*3+1]=E.g,v[H*3+2]=E.b}L.setAttribute("color",new y.BufferAttribute(v,3)),
T=xe(new y.MeshStandardMaterial({vertexColors:!0,roughness:1}))}let P=new y.Mesh(L,T);if(P.receiveShadow=!0,e<=1&&A.roads){let l=In(t,f,o);l&&P.add(l)}
return{mesh:P,h:f,seg:o}}function tn(t,e){let n=K.base;!n||!n.maskData||(n.maskData[t.tj*n.ntx+t.ti]=e,n.maskTex.needsUpdate=!0)}function Fn(t){t.mesh&&
(Me(t.mesh),t.mesh=null,t.h=null,t.lod=-1,tn(t,0))}var Lt=0,On=3;function It(){if(!K.base)return;let t=b.x,e=b.z,o=1+(b.fly?Math.max(0,b.y-et(t,e)):0)/
250,a=[];for(let s of K.active){let r=Math.max(0,Math.hypot(s.cx-t,s.cz-e)-O*.7),i=-1;for(let c=0;c<kt.length;c++)if(r<kt[c].dist*o){i=c;break}s.want=
i,i<0&&s.mesh&&r>kt[kt.length-1].dist*o*1.15&&Fn(s),i>=0&&i!==s.lod&&!s.loading&&!(s.failAt&&performance.now()-s.failAt<8e3)&&a.push([r,s])}a.sort((s,r)=>s[0]-
r[0]),K.queue=a.length;for(let[,s]of a){if(Lt>=On)break;let r=s.want;s.loading=!0,Lt++,Gn(s,r).then(i=>{if(Lt--,s.loading=!1,s.want<0){Me(i.mesh);return}
let c=s.mesh;s.mesh=i.mesh,s.h=i.h,s.seg=i.seg,s.lod=r,Q.add(i.mesh),c&&Me(c),K.loaded++,tn(s,1)}).catch(i=>{Lt--,s.loading=!1,s.failAt=performance.now(),
console.error("Petak gagal dimuat",s.key,i)})}}function Fe(t,e){let n=[];for(let o of t.features||[]){let a=o.geometry;if(!a)continue;let s=o.properties||
{},r=String(s.jenis||s.JENIS||s.type||"batas"),i=a.type==="Polygon"?[a.coordinates]:a.type==="MultiPolygon"?a.coordinates:[];for(let c of i)n.push({jenis:r,
rings:c})}return{name:e,features:n}}function fe(t){for(let e of t.features){e.bb=[1e18,1e18,-1e18,-1e18];for(let[n,o]of e.rings[0])e.bb[0]=Math.min(e.
bb[0],n),e.bb[1]=Math.min(e.bb[1],o),e.bb[2]=Math.max(e.bb[2],n),e.bb[3]=Math.max(e.bb[3],o)}return t.kinds=[...new Set(t.features.map(e=>e.jenis))],t}
function Oe(t,e,n){let o=!1;for(let a=0,s=t.length-1;a<t.length;s=a++){let[r,i]=t[a],[c,f]=t[s];i>n!=f>n&&e<(c-r)*(n-i)/(f-i)+r&&(o=!o)}return o}function Te(t,e){
if(!A.batas)return null;let n=new Set;for(let o of A.batas.features)t<o.bb[0]||t>o.bb[2]||e<o.bb[1]||e>o.bb[3]||Oe(o.rings[0],t,e)&&!o.rings.slice(1).
some(a=>Oe(a,t,e))&&n.add(o.jenis);return n}var Nn=t=>/jamrek/i.test(t)?"#ffdf5a":/buffer/i.test(t)?"rgba(95,200,255,.8)":/koridor/i.test(t)?"rgba(95,\
200,255,.45)":/iup/i.test(t)?"#ff4b3e":"#ff9f43",_n=t=>/jamrek/i.test(t)?"area jamrek":/buffer/i.test(t)?"buffer 200 m":/koridor/i.test(t)?"koridor ja\
lan":t,b={x:0,z:0,y:0,vy:0,yaw:0,pitch:-.08,fly:!1,onGround:!1},Un=1.65,X={},ft=!1,Ht=!0,st=!1,ue=!1,it=!1,lt=!1;addEventListener("keydown",t=>{if(ft){
if(t.code==="Tab"){t.preventDefault(),Qt();return}if(X[t.code]=!0,!(Ht&&!st))switch(t.code){case"KeyE":Re();break;case"KeyR":V("Aksi sulam/pupuk aktif\
 setelah titik tanam dimuat");break;case"KeyF":b.fly=!b.fly,b.vy=0,b.fly&&(b.y+=25),V(b.fly?"\u{1F681} Mode drone \xB7 Space naik, C turun, Shift cepat":
"\u{1F6B6} Mode jalan kaki");break;case"KeyG":en(b.x,b.z);break;case"KeyM":Gt();break;case"KeyH":ue=!ue,document.body.classList.toggle("nohud",ue);break;case"\
KeyB":Wn();break;case"KeyK":N.auto?(N.auto=!1,St(0,"manual")):N.level<2?St(N.level+1,"manual"):(N.auto=!0,St(1,"manual"));break;case"KeyV":q&&(q.setVisible(
!q.visible),q.update(Z.position,b.fly,!0),V(q.visible?"\u{1F333} Pohon: tampil":"Pohon: sembunyi"));break;case"KeyQ":nn();break;case"BracketRight":case"\
BracketLeft":V("Prediksi per tahun aktif setelah titik tanam dimuat");break;case"Space":!b.fly&&b.onGround&&(b.vy=5.2,b.onGround=!1),t.preventDefault();
break}}});addEventListener("keyup",t=>{X[t.code]=!1});addEventListener("blur",()=>{for(let t in X)X[t]=!1});var Mt=nt.domElement;function Xt(){try{let t=Mt.
requestPointerLock&&Mt.requestPointerLock();t&&t.catch&&t.catch(()=>Ee())}catch{Ee()}}function Ee(){st||(st=!0,V("Klik-tahan & geser mouse untuk melih\
at sekeliling")),ve(!1)}document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===Mt?(st=!1,ve(!1)):!st&&!it&&!lt&&ve(!0)});document.
addEventListener("pointerlockerror",Ee);var Se=!1;Mt.addEventListener("mousedown",t=>{if(ft){if(document.pointerLockElement===Mt){t.button===0&&Re();return}
st&&(Se=!0)}});addEventListener("mouseup",()=>Se=!1);Mt.addEventListener("contextmenu",t=>t.preventDefault());addEventListener("mousemove",t=>{let e=document.
pointerLockElement===Mt;if(!e&&!(st&&Se))return;let n=e?.0022:.004;b.yaw-=t.movementX*n,b.pitch=U(b.pitch-t.movementY*n,-1.5,1.5)});function ve(t){Ht=
t,$("pause").classList.toggle("show",t&&ft&&!it&&!lt)}$("pause").onclick=()=>Xt();var dt=[],Ct=!0;function en(t,e){let n=et(t,e),o=Jt(t,e);if(dt.some(
h=>Math.hypot(h.x-t,h.z-e)<2.5)){V("Sudah ada penanda di dekat sini");return}let a=new y.Group;a.position.set(t,n,e);let s=new y.Mesh(new y.CylinderGeometry(
.03,.03,2,6),new y.MeshStandardMaterial({color:"#ddd"}));s.position.y=1,a.add(s);let r=new y.Mesh(new y.PlaneGeometry(.7,.45),new y.MeshStandardMaterial(
{color:o>ot?"#e0322b":"#f2c641",side:y.DoubleSide}));r.position.set(.35,1.75,0),a.add(r),a.visible=Ct,Q.add(a);let[i,c]=Rt(t,e),f=Te(i,c),u={x:t,z:e,y:n,
slope:o,E:i,N:c,obj:a,zone:f&&f.size?[...f].join(", "):"di luar batas",id:"P-"+String(dt.length+1).padStart(2,"0")};dt.push(u),V(`\u{1F6A9} ${u.id}: l\
ereng ${F(o)}\xB0 ${o>ot?"\u2014 melebihi batas "+ot+"\xB0":"\u2014 masih \u2264 "+ot+"\xB0"}`,o>ot?"bad":"ok")}function Wn(){Ct=!Ct,dt.forEach(t=>t.obj.
visible=Ct),V(Ct?"Penanda: tampil":"Penanda: sembunyi")}var xt=null,Bt=null,zt=new y.Vector3;function Kn(){Z.getWorldDirection(zt);let t=Z.position,e=null,
n=1e9;for(let o of dt){let a=new y.Vector3(o.x,o.y+1.4,o.z),s=a.clone().sub(t),r=s.length();if(r>8)continue;let i=zt.angleTo(s);i>Math.atan2(.7,r)+.05||
i+r*.05<n&&(n=i+r*.05,e={kind:"flag",ref:o,p:a})}if(!e)for(let o=.5;o<30;o+=.25){let a=t.x+zt.x*o,s=t.y+zt.y*o,r=t.z+zt.z*o;if(s<=et(a,r)+.05){e={kind:"\
ground",p:new y.Vector3(a,s,r)};break}}return e}function qn(t){return t?t.kind==="flag"?`<b>[E]</b> Periksa penanda <small>${t.ref.id}</small>`:"<b>[E\
]</b> Periksa titik tanah":""}function Re(){let t=xt;if(!t)return;let e;if(t.kind==="flag"){let n=t.ref;e=`<div class="ck">PENANDA</div><h3>${n.id}</h\
3><div class="cs">${n.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${F(n.E,1)} \xB7 N ${F(n.N,1)}</td></tr><tr><td>Elevasi</td><td>${F(n.y,2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${n.slope>ot?"bad":"ok"}">${F(n.slope)}\xB0</span></td></tr></table>`}else{let n=t.p,[o,a]=Rt(n.x,n.z),
s=Jt(n.x,n.z),r=Te(o,a);e=`<div class="ck">TITIK TANAH</div><h3>${F(et(n.x,n.z),2)} m dpl</h3><div class="cs">${r&&r.size?[...r].join(", "):Yt(o,a)?"d\
i luar batas":"di luar data DTM"}</div><table>
      <tr><td>Koordinat</td><td>E ${F(o,1)} \xB7 N ${F(a,1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${s>ot?"bad":s>15?"warn":"ok"}">${F(s)}\
\xB0</span> (${F(Math.tan(s*Math.PI/180)*100,0)}%)</td></tr>
      <tr><td>Jarak</td><td>${F(Z.position.distanceTo(n),1)} m</td></tr></table><div class="hint">Tekan G untuk menancapkan penanda di posisi berdiri.\
</div>`}Bt=t,$("card").innerHTML=e,$("card").classList.add("show")}function nn(){Bt=null,$("card").classList.remove("show")}function on(){let t=K.base,
e=t.nOk*t.cellArea/1e4,n=dt.filter(a=>a.slope>ot).length,o=`<h2>Laporan \xB7 ${A.site}</h2><div class="cs">${new Date().toLocaleString("id-ID")} \xB7 3D \
Maker Prediction ${Ke}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${A.dtm.name}</td></tr><tr><td>Ortho</td><td>${A.ortho?A.ortho.name:"\u2014"}</td></tr><tr><td>Batas</td><td\
>${A.batas?A.batas.name:"\u2014"}</td></tr>
  <tr><td>Sistem koordinat</td><td>${A.dtm.epsg?"EPSG:"+A.dtm.epsg:"tidak diketahui"}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${F(e,0)} ha</\
td></tr>
  <tr><td>Rentang elevasi</td><td>${F(t.zmin,1)} s.d. ${F(t.zmax,1)} m</td></tr></table>
  <h4>Penanda lapangan (${dt.length}, ${n} melebihi ${ot}\xB0)</h4>`;return o+=dt.length?`<table>${dt.map(a=>`<tr><td>${a.id}</td><td>E ${F(a.E,1)} \xB7 \
N ${F(a.N,1)} \xB7 ${F(a.y,1)} m \xB7 lereng ${F(a.slope)}\xB0 \xB7 ${a.zone}</td></tr>`).join("")}</table>`:'<div class="cs">Belum ada penanda. Tekan\
 G di lapangan.</div>',o}function Vn(){let t=document.createElement("div");return t.innerHTML=on().replace(/<\/tr>/g,`
`).replace(/<\/td><td>/g,": ").replace(/<\/h[24]>/g,`
`),t.textContent}function Qt(){lt=!lt,$("report").classList.toggle("show",lt),lt?(document.pointerLockElement&&document.exitPointerLock(),$("pause").classList.
remove("show"),$("reportBody").innerHTML=on()):st||Xt()}$("reportClose").onclick=()=>Qt();$("reportCopy").onclick=()=>{navigator.clipboard&&navigator.
clipboard.writeText(Vn()).then(()=>V("Laporan disalin","ok")).catch(()=>V("Gagal menyalin","bad"))};function V(t,e=""){let n=document.createElement("d\
iv");n.className="toast "+e,n.innerHTML=t,$("toasts").appendChild(n),setTimeout(()=>n.classList.add("out"),3400),setTimeout(()=>n.remove(),3900)}var an=$(
"minimap"),ut=an.getContext("2d"),gt=$("bigmap"),qt=gt.getContext("2d");function sn(t,e,n){if(A.roads){t.strokeStyle="rgba(235,215,170,.9)",t.lineWidth=
Math.max(1.2,n*.9);for(let o of A.roads){t.beginPath();for(let i=0;i<o.P.length;i+=8){let[c,f]=e(o.P[i],o.P[i+1]);i?t.lineTo(c,f):t.moveTo(c,f)}let a=o.
P.length,[s,r]=e(o.P[a-2],o.P[a-1]);t.lineTo(s,r),t.stroke()}}if(A.batas){for(let o of A.batas.features){t.strokeStyle=Nn(o.jenis),t.lineWidth=/buffer|koridor/i.
test(o.jenis)?1:/iup/i.test(o.jenis)?n*1.6:n,t.setLineDash(/iup/i.test(o.jenis)?[8,5]:[]);for(let a of o.rings)t.beginPath(),a.forEach(([s,r],i)=>{let[
c,f]=e(s,r);i?t.lineTo(c,f):t.moveTo(c,f)}),t.stroke()}t.setLineDash([])}}function rn(t,e){for(let n of dt){let[o,a]=e(n.E,n.N);t.fillStyle=n.slope>ot?
"#e0322b":"#f2c641",t.fillRect(o-2,a-7,6,4),t.fillStyle="#fff",t.fillRect(o-2,a-7,1,9)}}function cn(t,e,n,o=1){t.save(),t.translate(e,n),t.rotate(-b.yaw),
t.fillStyle="#ff7a1a",t.strokeStyle="#fff",t.lineWidth=2,t.beginPath(),t.moveTo(0,-9*o),t.lineTo(6*o,7*o),t.lineTo(0,3*o),t.lineTo(-6*o,7*o),t.closePath(),
t.fill(),t.stroke(),t.restore()}function Jn(){let t=an.width,e=300,n=t/(2*e),o=A.dtm.bounds,a=K.base.canvas,[s,r]=Rt(b.x,b.z);ut.fillStyle=`rgb(${at})`,
ut.fillRect(0,0,t,t);let i=a.width/(o.maxx-o.minx),c=a.height/(o.maxy-o.miny);ut.drawImage(a,(s-e-o.minx)*i,(o.maxy-r-e)*c,2*e*i,2*e*c,0,0,t,t);let f=(u,h)=>[
(u-s+e)*n,(r-h+e)*n];sn(ut,f,1.5),rn(ut,f),cn(ut,t/2,t/2),ut.fillStyle="#fff",ut.font="bold 12px Segoe UI",ut.fillText("U",t/2-4,13)}function he(t,e){
let n=A.dtm.bounds;return[(t-n.minx)/(n.maxx-n.minx)*gt.width,(n.maxy-e)/(n.maxy-n.miny)*gt.height]}function ln(){qt.drawImage(K.base.canvas,0,0,gt.width,
gt.height),sn(qt,he,1.5),rn(qt,he);let[t,e]=Rt(b.x,b.z),[n,o]=he(t,e);cn(qt,n,o,1.3)}function Gt(){if(it=!it,$("map").classList.toggle("show",it),it){
document.pointerLockElement&&document.exitPointerLock(),$("pause").classList.remove("show");let t=A.dtm.bounds,e=(t.maxx-t.minx)/(t.maxy-t.miny),n=innerWidth*
.86,o=n/e;o>innerHeight*.8&&(o=innerHeight*.8,n=o*e),gt.width=n,gt.height=o,ln()}else st||Xt()}gt.addEventListener("click",t=>{let e=gt.getBoundingClientRect(),
n=A.dtm.bounds,o=n.minx+(t.clientX-e.left)/e.width*(n.maxx-n.minx),a=n.maxy-(t.clientY-e.top)/e.height*(n.maxy-n.miny);if(!Yt(o,a)){V("Lokasi itu di l\
uar data DTM","bad");return}He(o,a),V("\u{1F4CD} Pindah lokasi"),ln()});$("mapClose").onclick=()=>Gt();addEventListener("keydown",t=>{it&&t.code==="Ke\
yM"&&Ht&&Gt(),t.code==="Escape"&&(it||lt)&&(it&&Gt(),lt&&Qt())});function He(t,e){let[n,o]=yt(t,e);b.x=n,b.z=o,b.vy=0,b.y=et(n,o)+(b.fly?40:0),It()}function Yn(){
let t=(Math.atan2(-Math.sin(b.yaw),Math.cos(b.yaw))*180/Math.PI+360)%360,e={0:"U",45:"TL",90:"T",135:"TG",180:"S",225:"BD",270:"B",315:"BL"},n="",o=100;
for(let a=0;a<360;a+=15){let s=(a-t+540)%360-180;if(Math.abs(s)>o)continue;let r=e[a];n+=`<span style="left:${50+s/o*50}%" class="${r?"L":""}">${r||"\xB7"}\
</span>`}$("compass").innerHTML=n+`<b>${Math.round(t)}\xB0</b>`}var dn=[{name:"Rendah",pr:.75,shadow:!1,lod:[170,600,1600],r0:10,l0:25,r1:280,l1:7e3,fog:2200},
{name:"Sedang",pr:1,shadow:!0,map:1024,lod:[220,800,2200],r0:15,l0:40,r1:420,l1:16e3,fog:3e3},{name:"Tinggi",pr:1.5,shadow:!0,map:2048,lod:[260,900,2800],
r0:19,l0:60,r1:560,l1:26e3,fog:3800}],N={level:1,auto:!0,fogFar:3e3,lowT:0,highT:0};try{let t=JSON.parse(localStorage.getItem("3dmp_q")||"null");t&&(N.
level=U(t.level|0,0,2),N.auto=!!t.auto)}catch{}function St(t,e){N.level=U(t,0,2);let n=dn[N.level];nt.setPixelRatio(Math.min(devicePixelRatio,n.pr)),nt.
setSize(innerWidth,innerHeight),Y.castShadow!==n.shadow&&(Y.castShadow=n.shadow),n.shadow&&Y.shadow.mapSize.x!==n.map&&(Y.shadow.mapSize.set(n.map,n.map),
Y.shadow.map&&(Y.shadow.map.dispose(),Y.shadow.map=null)),kt.forEach((o,a)=>o.dist=n.lod[a]),q&&(Object.assign(q,{R0:n.r0,lim0:n.l0,R1:n.r1,lim1:n.l1}),
q.update(Z.position,b.fly,!0)),N.fogFar=n.fog,N.lowT=N.highT=0;try{localStorage.setItem("3dmp_q",JSON.stringify({level:N.level,auto:N.auto}))}catch{}e&&
V(`Grafis: ${n.name}${N.auto?" (otomatis)":""}${e==="auto"?" \xB7 disesuaikan dengan kecepatan laptop":""}`)}function Xn(t){!N.auto||!ft||Ht&&!st||(t<
24&&N.level>0?++N.lowT>=3&&St(N.level-1,"auto"):N.lowT=0,t>55&&N.level<2?++N.highT>=15&&St(N.level+1,"auto"):N.highT=0)}var Ne=performance.now(),me=0,
pe=0,ge=performance.now(),be=0,Vt=0;function jt(t){let e=X.ShiftLeft||X.ShiftRight;X.ArrowLeft&&(b.yaw+=1.8*t),X.ArrowRight&&(b.yaw-=1.8*t),X.ArrowUp&&
(b.pitch=U(b.pitch+1.2*t,-1.5,1.5)),X.ArrowDown&&(b.pitch=U(b.pitch-1.2*t,-1.5,1.5));let n=0,o=0;X.KeyW&&(o+=1),X.KeyS&&(o-=1),X.KeyA&&(n-=1),X.KeyD&&
(n+=1);let a=Math.hypot(n,o)||1;n/=a,o/=a;let s=Math.sin(b.yaw),r=Math.cos(b.yaw),i=b.fly?e?120:30:e?9:4.3,c=A.dtm.bounds,[f,u]=yt(c.minx+2,c.miny+2),
[h,p]=yt(c.maxx-2,c.maxy-2);if(b.x=U(b.x+(-s*o+r*n)*i*t,f,h),b.z=U(b.z+(-r*o-s*n)*i*t,p,u),!b.fly&&q){let[m,g]=q.collide(b.x,b.z);b.x=m,b.z=g}let d=et(
b.x,b.z);b.fly?(X.Space&&(b.y+=i*.7*t),(X.KeyC||X.ControlLeft)&&(b.y-=i*.7*t),b.y=U(b.y,d+.5,d+1500),b.onGround=!1):(b.vy-=18*t,b.y+=b.vy*t,b.y<=d?(d-
b.y<.6?b.y=d:b.y+=(d-b.y)*Math.min(1,t*12),b.vy=0,b.onGround=!0):b.onGround=b.y-d<.05);let x=(n||o)&&b.onGround&&!b.fly;jt.bob=(jt.bob||0)+(x?t*(e?13:
9):0);let w=x?Math.sin(jt.bob)*(e?.06:.035):0;fn(w)}function fn(t=0){Z.position.set(b.x,b.y+(b.fly?0:Un)+t,b.z),Z.rotation.set(b.pitch,b.yaw,0),Q.userData.
sky.position.copy(Z.position);let e=b.fly?b.y-et(b.x,b.z):0,n=U(70+e*1.2,70,260),o=et(b.x,b.z),a=n*2/2048,s=Math.round(b.x/a)*a,r=Math.round(b.z/a)*a;
Y.target.position.set(s,o,r),Y.position.copy(Y.target.position).addScaledVector(zn,450),Math.abs(Y.shadow.camera.right-n)>5&&(Object.assign(Y.shadow.camera,
{left:-n,right:n,top:n,bottom:-n}),Y.shadow.camera.updateProjectionMatrix()),Q.fog.far=N.fogFar+e*6,Q.fog.near=Math.min(700,N.fogFar*.25)+e*2}function Qn(){
xt=Kn(),$("prompt").innerHTML=qn(xt),$("prompt").classList.toggle("show",!!xt&&xt.kind==="flag"),$("cross").classList.toggle("hot",!!xt&&xt.kind==="fl\
ag"),Bt&&Bt.p&&Z.position.distanceTo(Bt.p)>40&&nn();let[t,e]=Rt(b.x,b.z),n=et(b.x,b.z),o=Jt(b.x,b.z);$("coord").textContent=`E ${F(t,1)} \xB7 N ${F(e,
1)}`,$("elev").textContent=`${F(n,2)} m`+(b.fly?` \xB7 tinggi terbang ${F(b.y-n,0)} m`:""),$("slope").textContent=`${F(o)}\xB0  (${F(Math.tan(o*Math.PI/
180)*100,0)}%)`,$("slopebox").classList.toggle("bad",o>ot),$("slopebox").classList.toggle("warn",o>15&&o<=ot),$("mode").textContent=b.fly?"\u{1F681} Drone":
"\u{1F6B6} Jalan";let a=Te(t,e),s=A.batas&&A.batas.kinds.some(c=>/iup/i.test(c)),r=a?[...a].filter(c=>!/iup/i.test(c)):[];$("where").textContent=(r.length?
"Dalam "+[...new Set(r.map(_n))].sort().join(" \xB7 "):Yt(t,e)?"Di luar batas":"Di luar data DTM")+(s&&!(a&&[...a].some(c=>/iup/i.test(c)))?" \xB7 \u26A0 luar\
 IUP":""),Yn();let i=q&&q.stats?` \xB7 pohon 3D ${q.stats.near}, jauh ${F(q.stats.imp,0)}`:"";$("load").textContent=(K.queue||Lt?`Memuat petak medan\u2026 \
(${K.queue} antre)`:`Petak termuat: ${K.active.filter(c=>c.mesh).length} dari ${K.active.length}`)+i}function un(){let t=performance.now(),e=Math.min(
(t-Ne)/1e3,.05);Ne=t,A&&K.base&&(ft&&(!Ht||st)&&!it&&!lt?jt(e):ft||(b.yaw+=e*.05,fn()),me+=e,me>.25&&(me=0,It(),q&&q.update(Z.position,b.fly)),q&&q.tick(
t/1e3),ft&&(Qn(),pe+=e,pe>.08&&(pe=0,Jn()))),be++;let n=performance.now();n-ge>1e3&&(Vt=Math.round(be*1e3/(n-ge)),be=0,ge=n,Xn(Vt),$("tag").textContent=
`3D Maker Prediction \xB7 ${Ke} \xB7 ${Vt} FPS \xB7 grafis ${dn[N.level].name}${N.auto?" (otomatis)":""} \xB7 K ganti`),nt.render(Q,Z),requestAnimationFrame(
un)}addEventListener("resize",()=>{nt.setSize(innerWidth,innerHeight),Z.aspect=innerWidth/innerHeight,Z.updateProjectionMatrix()});var ht={dtm:null,ortho:null,
batas:null};function Ae(t,e){ht[t]=e;let n={dtm:"fDtm",ortho:"fOrtho",batas:"fBatas"}[t];$(n).classList.toggle("ok",!!e),$(n).querySelector(".nm").textContent=
e?`${e.name} \xB7 ${F(e.size/1048576,1)} MB`:"",$("startBtn").disabled=!ht.dtm}document.querySelectorAll(".fi input").forEach(t=>t.addEventListener("c\
hange",()=>{t.files[0]&&Ae(t.dataset.k,t.files[0])}));async function Zn(t){if(/\.(geo)?json$/i.test(t.name))return"batas";if(!/\.tiff?$/i.test(t.name))
return null;try{return(await ye(t)).spp>=3?"ortho":"dtm"}catch{return null}}addEventListener("dragover",t=>{t.preventDefault(),document.body.classList.
add("dragover")});addEventListener("dragleave",()=>document.body.classList.remove("dragover"));addEventListener("drop",async t=>{if(t.preventDefault(),
document.body.classList.remove("dragover"),!ft)for(let e of t.dataTransfer.files){let n=await Zn(e);n?Ae(n,e):V(`${e.name}: format tidak dikenali`,"ba\
d")}});function bt(t){$("busy").classList.add("show"),$("busyMsg").textContent=t}function _e(){$("busy").classList.remove("show")}var Ue=t=>t.type==="\
Polygon"?[t.coordinates]:t.type==="MultiPolygon"?t.coordinates:[],to=t=>t.type==="LineString"?[t.coordinates]:t.type==="MultiLineString"?t.coordinates:
[],pt=null;async function Ft(t,e){try{bt("Membaca data\u2026");let n,o=null,a=null,s,r="File lokal",i=[],c=[];if(t==="demo"){let g=Dn();n=g.dtm,o=g.ortho,
a=fe(g.batas),s="Data contoh (dummy)",r="Data contoh"}else if(t==="local"){let g=await ye(ht.dtm);if(g.spp!==1)throw new Error("File DTM harus berisi \
1 band elevasi.");if(n=Ie(g),ht.ortho){let M=await ye(ht.ortho);if(M.spp<3)throw new Error("File ortho harus berisi band RGB.");o=Ge(M),M.epsg&&g.epsg&&
M.epsg!==g.epsg&&V("Peringatan: sistem koordinat ortho berbeda dengan DTM","bad")}ht.batas&&(a=fe(Fe(JSON.parse(await ht.batas.text()),ht.batas.name))),
s=(ht.dtm.name.split(/[_\s.]/)[0]||"Area").toUpperCase()}else{bt(`Membaca daftar file ${e.name} di Drive\u2026`);let g=await Be(e),M=g["00_dasar"]||[],
k=M.filter(v=>/\.tiff?$/i.test(v.name)),L=k.find(v=>/dtm|dem/i.test(v.name)),S=k.find(v=>/ortho/i.test(v.name));if(!L)throw new Error(`Folder ${e.name}\
/00_dasar di Drive belum berisi file DTM.`);bt("Membuka DTM dari Drive\u2026"),n=Ie(await we(await de(L),L.name,+L.size)),S&&(bt("Membuka foto udara d\
ari Drive\u2026"),o=Ge(await we(await de(S),S.name,+S.size))),bt("Membaca batas, jamrek, jalan, IUP\u2026");let T=[],P=Wt(g["02_jamrek"]||[]),l=M.find(
v=>/\.(geo)?json$/i.test(v.name));if(l){let v=Fe(JSON.parse(new TextDecoder().decode(await ce(l))),l.name);T.push(...v.features.filter(H=>!(P.length&&
/jamrek/i.test(H.jenis))))}for(let v of P){let H=await Kt(v),C=je(v.base);c.push(C);for(let G of H.feats)for(let W of Ue(G.geometry))T.push({jenis:"ja\
mrek",period:C.label,rings:W})}for(let v of Wt(g["06_pendukung"]||[]).filter(H=>/jalan|road/i.test(H.base))){let H=await Kt(v);for(let C of H.feats)for(let G of to(
C.geometry))G.length>1&&i.push({coords:G,width:+(C.properties.LEBAR_M||C.properties.lebar_m)||7})}let E=pt.kids.find(v=>/^00_umum$/i.test(v.name));if(E)
for(let v of Wt(await Dt(E.id)).filter(H=>/iup|tambang/i.test(H.base))){let H=await Kt(v);for(let C of H.feats)for(let G of Ue(C.geometry))T.push({jenis:"\
IUP",rings:G})}a=T.length?fe({name:`Drive \xB7 ${vt}/${e.name}`,features:T}):null,s=e.name.toUpperCase(),r="Google Drive";try{localStorage.setItem("3d\
mp_site",e.name)}catch{}}let f=n.bounds;A={dtm:n,ortho:o,batas:a,site:s,source:r,periods:c,cx:Math.round((f.minx+f.maxx)/2),cy:Math.round((f.miny+f.maxy)/
2)},i.length&&Ze(i),await Cn(bt);let u=A.cx,h=A.cy,p=a?a.features.filter(g=>/jamrek/i.test(g.jenis)):[];if(p.length){let g=p.reduce((M,k)=>(k.bb[2]-k.
bb[0])*(k.bb[3]-k.bb[1])>(M.bb[2]-M.bb[0])*(M.bb[3]-M.bb[1])?k:M);u=(g.bb[0]+g.bb[2])/2,h=(g.bb[1]+g.bb[3])/2}if(!Yt(u,h)){let g=K.base,M=1e18,k=u,L=h;
for(let S=0;S<g.ny;S++)for(let T=0;T<g.nx;T++)if(g.ok[S*g.nx+T]){let P=f.minx+T*g.sx,l=f.maxy-S*g.sy,E=(P-u)**2+(l-h)**2;E<M&&(M=E,k=P,L=l)}u=k,h=L}bt(
"Menyiapkan pohon\u2026"),q||(q=new Nt(Q,nt,et),await q.build()),St(N.level),A.trees=q.plantInPolygons(p.length?p:a?a.features.filter(g=>!/buffer|koridor|iup/i.
test(g.jenis)):[],yt,4,"ilustrasi",A.roads),He(u,h),b.fly=!0,b.y=et(b.x,b.z)+60,b.pitch=-.35;let d=K.base;$("siteName").textContent=A.site;let x=(g,M)=>`\
<div class="r"><span>${g}</span><span>${M}</span></div>`,w=[...new Map(c.map(g=>[g.key,g])).values()].sort((g,M)=>g.sort-M.sort).map(g=>g.label);$("in\
fo").innerHTML=x("Sumber",r+(J.user&&r==="Google Drive"?` \xB7 ${Tt(J.user.emailAddress)}`:""))+x("DTM",`${F(n.res,1)} m \xB7 ${n.epsg?"EPSG:"+n.epsg:
"CRS ?"}`)+x("Ortho",o?`${F(o.res,2)} m`:"tidak ada")+x("Luas berdata",`\xB1${F(d.nOk*d.cellArea/1e4,0)} ha`)+x("Elevasi",`${F(d.zmin,0)} s.d. ${F(d.zmax,
0)} m`)+x("Jamrek",p.length?`${p.length} polygon${w.length?" \xB7 "+Tt(w.join(", ")):""}`:"\u2014")+x("Jalan",A.roads?`${A.roads.length} ruas`:"\u2014")+
x("Batas IUP",a&&a.kinds.some(g=>/iup/i.test(g))?"ada":"\u2014")+x("Pohon",A.trees?`${F(A.trees,0)} \xB7 <span class="warn">ilustrasi</span>`:"belum a\
da (perlu batas/titik tanam)"),$("year").innerHTML=[0,1,2,3,4,5].map(g=>`<span class="${g===0?"on":""}">Th-${g}</span>`).join(""),n.epsg&&n.epsg!==32650&&
V(`Sistem koordinat EPSG:${n.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`),bt("Membangun medan 3D\u2026"),It();let m=performance.now();
for(;performance.now()-m<2e4;){await new Promise(M=>setTimeout(M,150)),It();let g=K.active.filter(M=>M.want===0);if(g.length&&g.every(M=>M.lod===0))break}
_e(),ft=!0,document.body.classList.remove("pre"),$("start").classList.remove("show"),Xt(),V(`Selamat datang di ${Tt(A.site)}. Mulai dari udara (mode d\
rone) \xB7 tekan F untuk turun berjalan`),A.trees&&setTimeout(()=>V("\u{1F333} Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam"),
1500)}catch(n){console.error(n),_e(),V("Gagal membuka data: "+Tt(n.message),"bad")}}var Tt=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",
">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),hn=/(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname)||location.hostname==="localhost";hn?Pe():
$("gMsg").textContent="Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.";async function We(){
try{$("gBtn").disabled=!0,$("gMsg").textContent="Menunggu login Google\u2026",await Ut("");let t=await Le();$("gUser").textContent=t.emailAddress,$("g\
Msg").textContent=`Mencari folder "${vt}" di Drive\u2026`,pt=await le(),$("gMsg").textContent="Pilih site:";let e=null;try{e=localStorage.getItem("3dm\
p_site")}catch{}$("sites").innerHTML=pt.sites.map((n,o)=>`<button class="btn site${n.name===e?" last":""}" data-i="${o}">${Tt(n.name)}</button>`).join(
""),$("sites").querySelectorAll("button").forEach(n=>n.onclick=()=>Ft("drive",pt.sites[+n.dataset.i])),$("gBtn").textContent="Ganti akun",$("gBtn").disabled=
!1}catch(t){$("gBtn").disabled=!1,$("gMsg").textContent="Gagal: "+t.message}}$("gBtn").onclick=()=>{if(!hn){V("Buka https://3d-maker-prediction.vercel\
.app untuk login Google","bad");return}pt?(pt=null,$("sites").innerHTML="",Ut("select_account").then(We).catch(t=>$("gMsg").textContent="Gagal: "+t.message)):
We()};J.onExpired=()=>{$("relogin").classList.add("show")};$("reloginBtn").onclick=async()=>{try{await Ut(""),$("relogin").classList.remove("show"),K.
active.forEach(t=>{t.failAt=0}),V("Login diperbarui","ok")}catch(t){V("Gagal login: "+Tt(t.message),"bad")}};$("startBtn").onclick=()=>Ft("local");$("\
demoBtn").onclick=()=>Ft("demo");Z.position.set(0,200,400);Z.lookAt(0,0,0);un();window.__app={driveTest:async()=>(J.token="test",J.exp=Date.now()+3e6,
J.headers.Authorization="Bearer test",pt=await le(),pt.sites.map(t=>t.name)),openDrive:t=>Ft("drive",pt.sites[t]),prepRoads:Ze,get forest(){return q},
keys:X,get state(){return{started:ft,paused:Ht,dragLook:st,mapOpen:it,reportOpen:lt}},player:b,W:K,get D(){return A},step:jt,updateTiles:It,hAt:et,slopeAt:Jt,
teleport:He,placeFlag:en,toggleMap:Gt,toggleReport:Qt,interact:Re,get fps(){return Vt},openData:Ft,setPicked:Ae,scene:Q,camera:Z,renderer:nt};
