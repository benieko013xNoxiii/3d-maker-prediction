import*as x from"three";import{fromBlob as Sn}from"geotiff";import*as D from"three";import{Tree as dn,TreePreset as fn}from"@dgreenheck/ez-tree";var Mt=[{key:"payung",label:"Tajuk payung",base:"Ash Medium",w:.3,
mod:t=>{t.leaves.type="ash",t.branch.angle[1]=68,t.branch.angle[2]=70,t.branch.start[1]=.38,t.leaves.count=8,t.leaves.size*=1.35}},{key:"bulat",label:"\
Tajuk bulat",base:"Oak Medium",w:.25,mod:t=>{t.leaves.count=8,t.leaves.size*=1.3,t.leaves.tint=14215376}},{key:"lonjong",label:"Tajuk lonjong",base:"A\
spen Medium",w:.18,mod:t=>{t.leaves.type="ash",t.bark.type="oak",t.bark.tint=12101776,t.leaves.count=12,t.leaves.size*=1.5,t.leaves.tint=16777215}},{key:"\
kerucut",label:"Tajuk kerucut",base:"Pine Medium",w:.09,mod:t=>{t.leaves.count=12,t.branch.children[0]=38,t.leaves.size*=1.3}},{key:"semak",label:"Sem\
ak / bibit",base:"Bush 1",w:.18,mod:t=>{t.leaves.count=6,t.leaves.size*=1.25}}];function un(t){t.leaves.size*=Math.sqrt(t.leaves.count/Math.max(4,Math.
round(t.leaves.count*.55))),t.leaves.count=Math.max(4,Math.round(t.leaves.count*.55));let e=t.branch.levels;e>=3&&t.branch.children[String(e-1)]>3&&(t.
branch.children[String(e-1)]=3);for(let n in t.branch.sections)t.branch.sections[n]=Math.max(2,Math.round(t.branch.sections[n]*.45));for(let n in t.branch.
segments)t.branch.segments[n]=Math.max(3,Math.round(t.branch.segments[n]*.6))}function At(t){let e=Math.imul(t^2654435769,2246822507);return e^=e>>>13,
e=Math.imul(e,3266489909),e^=e>>>16,(e>>>0)/4294967296}var Ot=class{constructor(e,n,o){this.scene=e,this.renderer=n,this.hAt=o,this.models=[],this.ready=
!1,this.visible=!0,this.n=0,this.data=null,this.label="",this.near=[],this.imp=null,this.R0=19,this.R1=560,this.CAP0=60,this.CAP1=26e3,this.lim0=60,this.
lim1=26e3,this.last=new D.Vector3(1e9,0,0)}async build(){for(let e of Mt){let n=JSON.parse(JSON.stringify(fn[e.base]));e.mod(n),un(n);let o=new dn;o.loadFromJson(
n);let a=new D.Box3().setFromObject(o),s=a.max.y-a.min.y,r=Math.max(a.max.x-a.min.x,a.max.z-a.min.z),i=(a.max.x+a.min.x)/2,c=(a.max.z+a.min.z)/2;for(let w of[
o.branchesMesh,o.leavesMesh])w.geometry.translate(-i,-a.min.y,-c),w.geometry.scale(1/s,1/s,1/s),w.geometry.computeBoundingSphere();let d=o.branchesMesh.
material,f=o.leavesMesh.material,u=new D.MeshLambertMaterial({map:d.map,color:d.color}),p=new D.MeshLambertMaterial({map:f.map,color:f.color,alphaTest:.5,
side:D.DoubleSide}),l=(o.branchesMesh.geometry.index.count+o.leavesMesh.geometry.index.count)/3;this.models.push({arch:e,tree:o,aspect:r/s,tris:l,bGeo:o.
branchesMesh.geometry,bMat:u,lGeo:o.leavesMesh.geometry,lMat:p})}await this.waitTextures(),this.makeImpostors();for(let e of this.models){let n=new D.InstancedMesh(
e.bGeo,e.bMat,this.CAP0),o=new D.InstancedMesh(e.lGeo,e.lMat,this.CAP0);for(let a of[n,o])a.count=0,a.castShadow=!0,a.receiveShadow=!0,a.frustumCulled=
!1,this.scene.add(a);this.near.push({b:n,l:o})}this.ready=!0}async waitTextures(){let e=[];for(let o of this.models)for(let a of[o.bMat,o.lMat])for(let s of[
"map","normalMap","aoMap"])a[s]&&e.push(a[s]);let n=performance.now();for(;performance.now()-n<8e3&&!e.every(o=>o.image&&(o.image.complete===void 0||o.
image.complete)&&(o.image.width||o.image.naturalWidth));)await new Promise(o=>setTimeout(o,50))}makeImpostors(){let e=this.models.length,n=256,o=new D.WebGLRenderTarget(
n*e,n,{samples:4});o.texture.generateMipmaps=!0,o.texture.minFilter=D.LinearMipmapLinearFilter;let a=new D.Scene;a.add(new D.HemisphereLight("#f2f7ff",
"#6a7552",2.6));let s=new D.DirectionalLight("#fff4e0",2.4);s.position.set(.4,1,1.2),a.add(s);let r=this.renderer,i=r.getClearColor(new D.Color),c=r.getClearAlpha(),
d=r.toneMapping;r.setRenderTarget(o),r.setClearColor(0,0),r.clear(),this.models.forEach((m,g)=>{let M=new D.Group;M.add(new D.Mesh(m.bGeo,m.bMat),new D.Mesh(
m.lGeo,m.lMat)),a.add(M);let S=Math.max(.5,m.aspect/2)*1.04,C=new D.OrthographicCamera(-S,S,1.02,-.02,-10,10);C.position.set(0,0,3),C.lookAt(0,0,0),m.
impW=S*2,m.impH=1.04,r.setViewport(g*n,0,n,n),r.setScissor(g*n,0,n,n),r.setScissorTest(!0),r.render(a,C),a.remove(M)}),r.setScissorTest(!1),r.setRenderTarget(
null),r.setClearColor(i,c),r.toneMapping=d,r.setViewport(0,0,r.domElement.width/r.getPixelRatio(),r.domElement.height/r.getPixelRatio());let f=new D.PlaneGeometry(
1,1);f.translate(0,.5,0);let u=f.clone();u.rotateY(Math.PI/2);let p=hn([f,u]),l=new D.InstancedBufferAttribute(new Float32Array(this.CAP1),1);p.setAttribute(
"aArch",l);let w=new D.MeshLambertMaterial({map:o.texture,alphaTest:.42,side:D.DoubleSide,color:new D.Color(1.55,1.6,1.5)});w.onBeforeCompile=m=>{m.vertexShader=
`attribute float aArch;
`+m.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
 vMapUv.x = (vMapUv.x + aArch) / ${e}.0;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);")};let y=new D.InstancedMesh(
p,w,this.CAP1);y.count=0,y.frustumCulled=!1,y.castShadow=!0,y.receiveShadow=!1,y.customDepthMaterial=new D.MeshDepthMaterial({depthPacking:D.RGBADepthPacking,
map:o.texture,alphaTest:.42}),y.customDepthMaterial.onBeforeCompile=w.onBeforeCompile,this.scene.add(y),this.imp=y,this.impArch=l,this.atlas=o}plantInPolygons(e,n,o=4,a="\
ilustrasi",s=null){if(!e.length)return this.n=0,0;let r=1e18,i=1e18,c=-1e18,d=-1e18;for(let k of e)for(let j of k.rings)for(let[L,G]of j)L<r&&(r=L),G<
i&&(i=G),L>c&&(c=L),G>d&&(d=G);let f=Math.ceil((c-r)/o),u=Math.ceil((d-i)/o),p=document.createElement("canvas");p.width=f,p.height=u;let l=p.getContext(
"2d");l.fillStyle="#fff";for(let k of e){l.beginPath();for(let j of k.rings)j.forEach(([L,G],et)=>{let J=(L-r)/o,rt=(d-G)/o;et?l.lineTo(J,rt):l.moveTo(
J,rt)});l.fill("evenodd")}if(s){l.globalCompositeOperation="destination-out",l.lineCap="round",l.lineJoin="round";for(let k of s){l.lineWidth=(k.w+4)/
o,l.beginPath();for(let j=0;j<k.P.length;j+=2){let L=(k.P[j]-r)/o,G=(d-k.P[j+1])/o;j?l.lineTo(L,G):l.moveTo(L,G)}l.stroke()}l.globalCompositeOperation=
"source-over"}let w=l.getImageData(0,0,f,u).data,y=0;for(let k=3;k<w.length;k+=4)w[k]>127&&y++;let m=new Float32Array(y*6),g=Mt.reduce((k,j)=>k+j.w,0),
M=0,S=0;for(let k=0;k<u;k++)for(let j=0;j<f;j++,S++){if(w[S*4+3]<=127)continue;let L=At(S*7+1),G=At(S*7+2),et=At(S*7+3),J=At(S*7+4),rt=At(S*7+5),Xt=r+
(j+.5+(L-.5)*.35)*o,Qt=d-(k+.5+(G-.5)*.35)*o,[Rt,Ht]=n(Xt,Qt),it=0,Te=et*g;for(;it<Mt.length-1&&Te>Mt[it].w;)Te-=Mt[it].w,it++;let ln=Mt[it].key==="se\
mak"?.8+J*2.2:2+Math.pow(J,1.6)*11;m[M++]=Rt,m[M++]=Ht,m[M++]=ln,m[M++]=it,m[M++]=rt*Math.PI*2,m[M++]=L}this.data=m,this.n=y,this.label=a,this.spacing=
o;let C=64,R=1e18,T=1e18,H=-1e18,h=-1e18;for(let k=0;k<y;k++){let j=m[k*6],L=m[k*6+1];j<R&&(R=j),L<T&&(T=L),j>H&&(H=j),L>h&&(h=L)}let E=Math.floor((H-
R)/C)+1,v=Math.floor((h-T)/C)+1,$=new Uint32Array(E*v+1),B=new Uint32Array(y);for(let k=0;k<y;k++){let j=Math.floor((m[k*6+1]-T)/C)*E+Math.floor((m[k*
6]-R)/C);B[k]=j,$[j+1]++}for(let k=0;k<E*v;k++)$[k+1]+=$[k];let z=new Uint32Array(y),I=$.slice(0,E*v);for(let k=0;k<y;k++)z[I[B[k]]++]=k;return this.bins=
{B:C,bx0:R,bz0:T,nbx:E,nbz:v,start:$,idx:z},this.last.set(1e9,0,0),y}setVisible(e){if(this.visible=e,!!this.ready){this.imp.visible=e;for(let n of this.
near)n.b.visible=e,n.l.visible=e}}update(e,n,o=!1){if(!this.ready||!this.n||!this.visible||!o&&e.distanceToSquared(this.last)<4)return;this.last.copy(
e);let a=this.data,s=this.bins,r=this.hAt,i=Math.max(0,e.y-r(e.x,e.z)),c=n?Math.max(0,this.R0-i*.6):this.R0,d=this.R1+i*1.5,f=new D.Matrix4,u=new D.Quaternion,
p=new D.Vector3,l=new D.Vector3,w=new D.Vector3(0,1,0),y=this.near.map(()=>0),m=0,g=Math.max(0,Math.floor((e.x-d-s.bx0)/s.B)),M=Math.min(s.nbx-1,Math.
floor((e.x+d-s.bx0)/s.B)),S=Math.max(0,Math.floor((e.z-d-s.bz0)/s.B)),C=Math.min(s.nbz-1,Math.floor((e.z+d-s.bz0)/s.B)),R=d*.45;for(let T=S;T<=C;T++)for(let H=g;H<=
M;H++){let h=T*s.nbx+H;for(let E=s.start[h];E<s.start[h+1];E++){let v=s.idx[E],$=v*6,B=a[$],z=a[$+1],I=B-e.x,k=z-e.z,j=Math.sqrt(I*I+k*k);if(j>d||j>R&&
a[$+5]<(j-R)/(d-R)*.7)continue;let L=a[$+2],G=a[$+3]|0,et=r(B,z)-.05;if(u.setFromAxisAngle(w,a[$+4]),p.set(B,et,z),j<c&&y[G]<this.lim0){l.set(L,L,L),f.
compose(p,u,l);let J=this.near[G];J.b.setMatrixAt(y[G],f),J.l.setMatrixAt(y[G],f),y[G]++}else if(m<this.lim1){let J=this.models[G];l.set(L*J.impW,L*J.
impH,L*J.impW),f.compose(p,u,l),this.imp.setMatrixAt(m,f),this.impArch.array[m]=G,m++}}}this.near.forEach((T,H)=>{T.b.count=T.l.count=y[H],T.b.instanceMatrix.
needsUpdate=T.l.instanceMatrix.needsUpdate=!0}),this.imp.count=m,this.imp.instanceMatrix.needsUpdate=!0,this.impArch.needsUpdate=!0,this.stats={near:y.
reduce((T,H)=>T+H,0),imp:m}}tick(){}collide(e,n){if(!this.n||!this.visible)return[e,n];let o=this.bins,a=this.data,s=Math.floor((e-o.bx0)/o.B),r=Math.
floor((n-o.bz0)/o.B);for(let i=r-1;i<=r+1;i++)for(let c=s-1;c<=s+1;c++){if(c<0||i<0||c>=o.nbx||i>=o.nbz)continue;let d=i*o.nbx+c;for(let f=o.start[d];f<
o.start[d+1];f++){let u=o.idx[f]*6;if(a[u+2]<2.5)continue;let p=.25+a[u+2]*.02,l=e-a[u],w=n-a[u+1],y=Math.hypot(l,w);y<p&&y>1e-4&&(e=a[u]+l/y*p,n=a[u+
1]+w/y*p)}}return[e,n]}};function hn(t){let e=[],n=[],o=[],a=[],s=0;for(let i of t){let c=i.attributes.position,d=i.attributes.normal,f=i.attributes.uv;
for(let u=0;u<c.count;u++)e.push(c.getX(u),c.getY(u),c.getZ(u)),n.push(d.getX(u),d.getY(u),d.getZ(u)),o.push(f.getX(u),f.getY(u));for(let u=0;u<i.index.
count;u++)a.push(i.index.getX(u)+s);s+=c.count}let r=new D.BufferGeometry;return r.setAttribute("position",new D.Float32BufferAttribute(e,3)),r.setAttribute(
"normal",new D.Float32BufferAttribute(n,3)),r.setAttribute("uv",new D.Float32BufferAttribute(o,2)),r.setIndex(a),r}import{fromCustomClient as mn,BaseClient as pn,BaseResponse as gn}from"geotiff";import{parseShp as bn,parseDbf as yn}from"shpjs";import wn from"proj4";
var Mn="832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com",xt="3D Maker Prediction",xn="https://www.googleapis.com/auth/drive.r\
eadonly",ee="https://www.googleapis.com/drive/v3",Ft="application/vnd.google-apps.folder",En="+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs",q={token:null,
exp:0,headers:{},client:null,user:null,onExpired:null};function Re(){return new Promise((t,e)=>{if(window.google&&google.accounts&&google.accounts.oauth2)
return t();let n=document.createElement("script");n.src="https://accounts.google.com/gsi/client",n.async=!0,n.onload=()=>t(),n.onerror=()=>e(new Error(
"Layanan login Google tidak bisa dimuat (cek internet)")),document.head.appendChild(n)})}async function He(){try{await Re()}catch{}}function Nt(t=""){
return new Promise(async(e,n)=>{try{await Re()}catch(o){return n(o)}q.client||(q.client=google.accounts.oauth2.initTokenClient({client_id:Mn,scope:xn,
callback:()=>{}})),q.client.callback=o=>{if(o.error)return n(new Error(o.error_description||o.error));q.token=o.access_token,q.exp=Date.now()+(Number(
o.expires_in||3600)-60)*1e3,q.headers.Authorization="Bearer "+o.access_token,e(o)},q.client.error_callback=o=>n(new Error(o&&o.type==="popup_closed"?"\
Jendela login ditutup":o&&(o.message||o.type)||"Login gagal")),q.client.requestAccessToken({prompt:t})})}function ne(){q.onExpired&&q.onExpired()}async function Ae(t,e={}){let n=new URL(ee+t);for(let[a,s]of Object.entries(e))s!=null&&n.searchParams.set(a,
s);let o=await fetch(n,{headers:q.headers});if(o.status===401)throw ne(),new Error("Sesi login habis");if(!o.ok){let a=o.status+"";try{a=(await o.json()).
error.message}catch{}throw new Error("Drive: "+a)}return o.json()}async function $e(){let t=await Ae("/about",{fields:"user(displayName,emailAddress)"});
return q.user=t.user,t.user}async function Pe(t){let e=[],n;do{let o=await Ae("/files",{q:t,pageToken:n,pageSize:1e3,supportsAllDrives:!0,includeItemsFromAllDrives:!0,
fields:"nextPageToken,files(id,name,mimeType,size,modifiedTime)"});e.push(...o.files),n=o.nextPageToken}while(n);return e}var $t=t=>Pe(`'${t}' in pare\
nts and trashed=false`);async function oe(t){let e=await fetch(`${ee}/files/${t.id}?alt=media&supportsAllDrives=true`,{headers:q.headers});if(e.status===
401)throw ne(),new Error("Sesi login habis");if(!e.ok)throw new Error(`Gagal mengunduh ${t.name} (${e.status})`);return e.arrayBuffer()}var vn=/^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
async function ae(){let t=await Pe(`name='${xt}' and mimeType='${Ft}' and trashed=false`);if(!t.length)throw new Error(`Folder "${xt}" tidak ditemukan\
 di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);let e=null;for(let n of t){let o=await $t(n.id),a=o.filter(s=>s.mimeType===Ft&&vn.
test(s.name));a.length&&(!e||a.length>e.sites.length)&&(e={root:n,kids:o,sites:a})}if(!e)throw new Error(`Folder "${xt}" ditemukan, tapi tidak berisi \
folder site (BMO1, BMO2, GMO, LMO, SMO).`);return e.sites.sort((n,o)=>n.name.localeCompare(o.name)),e}async function De(t){let e=(await $t(t.id)).filter(
o=>o.mimeType===Ft),n={};return await Promise.all(e.map(async o=>{n[o.name]=(await $t(o.id)).filter(a=>a.mimeType!==Ft)})),n}var Zt=class extends gn{constructor(e,n){
super(),this.r=e,this.cr=n}get status(){return this.r.status}getHeader(e){let n=e.toLowerCase(),o=this.r.headers.get(n);return n==="content-range"?o||
this.cr:n==="content-type"?o||"application/octet-stream":o||void 0}async getData(){return this.r.arrayBuffer()}},te=class extends pn{constructor(e){super(
`${ee}/files/${e.id}?alt=media&supportsAllDrives=true`),this.size=Number(e.size||0)}async request({headers:e={},signal:n}={}){let o=await fetch(this.url,
{headers:{...e,...q.headers},signal:n});o.status===401&&ne();let a,s=/bytes=(\d+)-(\d+)/.exec(e.Range||e.range||"");return s&&o.status===206&&this.size&&
(a=`bytes ${s[1]}-${Math.min(+s[2],this.size-1)}/${this.size}`),new Zt(o,a)}};function se(t){return mn(new te(t),{blockSize:128*1024,cacheSize:300})}function _t(t){
let e={};for(let n of t){let o=/^(.*)\.(shp|dbf|prj|cpg)$/i.exec(n.name);o&&((e[o[1]]=e[o[1]]||{})[o[2].toLowerCase()]=n)}return Object.entries(e).filter(
([,n])=>n.shp).map(([n,o])=>({base:n,...o}))}function kn(t){if(!t)return null;let e=t.toUpperCase();if(e.includes("PROJCS")&&/UTM[_ ]ZONE[_ ]50N|ZONE 50N/.
test(e))return null;try{let n=wn(t,En);return o=>n.forward(o)}catch{return null}}function Se(t,e){let n=o=>typeof o[0]=="number"?e(o):o.map(n);return{
...t,coordinates:n(t.coordinates)}}var Tn=t=>{let e=!0,n=o=>{typeof o[0]=="number"?Math.abs(o[0])<1e8&&Math.abs(o[1])<1e8||(e=!1):o.forEach(n)};return n(
t.coordinates),e};async function Ut(t,e=oe){let[n,o,a,s]=await Promise.all([t.shp,t.dbf,t.prj,t.cpg].map(u=>u?e(u):null)),r=a?new TextDecoder().decode(
a):null,i=bn(n),c=o?yn(o,s?new TextDecoder().decode(s):void 0):[],d=kn(r),f=[];return i.forEach((u,p)=>{if(!u||!u.coordinates)return;let l={type:u.type,
coordinates:u.coordinates};l=Se(l,w=>[w[0],w[1]]),d&&(l=Se(l,d)),Tn(l)&&f.push({geometry:l,properties:c[p]||{}})}),{name:t.base,feats:f,crsNote:r?d?"d\
iubah ke UTM 50N":"UTM 50N":"tanpa .prj (dianggap UTM 50N)"}}function Le(t){let e=/^(\d{4})_(\d{4})/.exec(t);if(e)return{key:e[1]+"-"+e[2],label:`${e[1]}\
\u2013${e[2]}`,sort:+e[2]*100+12};if(e=/^(\d{2})(\d{2})[_\s-]/.exec(t),e&&+e[2]>=1&&+e[2]<=12){let n=2e3+ +e[1];return{key:e[1]+e[2],label:`${["Jan","\
Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][+e[2]-1]} ${n}`,sort:n*100+ +e[2]}}return{key:t,label:t,sort:0}}var Ne="v03.1",A=t=>document.getElementById(t),_=(t,e,n)=>Math.max(e,Math.min(n,t)),O=(t,e=1)=>Number(t).toLocaleString("id-ID",{minimumFractionDigits:e,
maximumFractionDigits:e}),ot=[62,74,60],nt=25;async function he(t){return me(await Sn(t),t.name,t.size)}async function me(t,e,n){let o=await t.getImageCount(),
a=[];for(let m=0;m<o;m++)a.push(await t.getImage(m));let s=a[0],r=(m,g)=>{try{return m.fileDirectory.getValue(g)}catch{return}},[i,c]=s.getOrigin(),[d,
f]=s.getResolution(),u=s.getWidth(),p=s.getHeight(),l={minx:i,maxy:c,maxx:i+u*d,miny:c+p*f},w=a.filter(m=>!((r(m,"NewSubfileType")||0)&4)).map(m=>({im:m,
w:m.getWidth(),h:m.getHeight(),res:d*u/m.getWidth()})).sort((m,g)=>m.res-g.res),y=s.getGeoKeys()||{};return{name:e,size:n,bounds:l,res:d,W:u,H:p,levels:w,
spp:s.getSamplesPerPixel(),nodata:s.getGDALNoData(),epsg:y.ProjectedCSTypeGeoKey||y.GeographicTypeGeoKey||null}}function _e(t,e){let n=t.levels[0];for(let o of t.
levels)o.res<=e*1.01&&(n=o);return n}function Ue(t,e,n,o,a,s,r){let i=t.bounds,c=Math.floor((n-i.minx)/e.res)-r,d=Math.ceil((a-i.minx)/e.res)+r,f=Math.
floor((i.maxy-s)/e.res)-r,u=Math.ceil((i.maxy-o)/e.res)+r;return{c0:c,r0:f,c1:d,r1:u,cc0:_(c,0,e.w),cr0:_(f,0,e.h),cc1:_(d,0,e.w),cr1:_(u,0,e.h)}}function ze(t){
return{...t,kind:"file",async heights(e,n,o,a,s,r){let i=(o-e)/(s-1),c=(a-n)/(r-1),d=_e(t,Math.min(i,c)),f=Ue(t,d,e,n,o,a,2),u=new Float32Array(s*r),p=new Uint8Array(
s*r);if(f.cc1<=f.cc0||f.cr1<=f.cr0)return{h:u,ok:p};let l=await d.im.readRasters({window:[f.cc0,f.cr0,f.cc1,f.cr1],interleave:!0,samples:[0]}),w=f.cc1-
f.cc0,y=f.cr1-f.cr0,m=t.nodata,g=M=>M===m||M!==M||M<-1e3||M>9e3;for(let M=0;M<r;M++){let S=a-M*c,C=(t.bounds.maxy-S)/d.res-.5-f.cr0;for(let R=0;R<s;R++){
let T=e+R*i,H=(T-t.bounds.minx)/d.res-.5-f.cc0,h=_(Math.floor(H),0,w-2),E=_(Math.floor(C),0,y-2),v=_(H-h,0,1),$=_(C-E,0,1),B=E*w+h,z=l[B],I=l[B+1],k=l[B+
w],j=l[B+w+1],L=M*s+R;if(!(H<-.5||C<-.5||H>w-.5||C>y-.5))if(!g(z)&&!g(I)&&!g(k)&&!g(j))u[L]=(z*(1-v)+I*v)*(1-$)+(k*(1-v)+j*v)*$,p[L]=1;else{let G=[[z,
(1-v)*(1-$)],[I,v*(1-$)],[k,(1-v)*$],[j,v*$]].filter(et=>!g(et[0])).sort((et,J)=>J[1]-et[1]);G.length&&G[0][1]>.2&&(u[L]=G[0][0],p[L]=1)}}}return{h:u,
ok:p}}}}function Ce(t){return{...t,kind:"file",async image(e,n,o,a,s,r){let i=_e(t,Math.min((o-e)/s,(a-n)/r)),c=Ue(t,i,e,n,o,a,1),d=document.createElement(
"canvas");d.width=s,d.height=r;let f=d.getContext("2d");if(f.fillStyle=`rgb(${ot})`,f.fillRect(0,0,s,r),c.cc1<=c.cc0||c.cr1<=c.cr0)return d;let u=await i.
im.readRGB({window:[c.cc0,c.cr0,c.cc1,c.cr1],interleave:!0}),p=c.cc1-c.cc0,l=c.cr1-c.cr0,w=document.createElement("canvas");w.width=p,w.height=l;let y=w.
getContext("2d"),m=y.createImageData(p,l),g=m.data;for(let T=0,H=0;T<p*l;T++,H+=3){let h=u[H],E=u[H+1],v=u[H+2];h+E+v<14?(g[T*4]=ot[0],g[T*4+1]=ot[1],
g[T*4+2]=ot[2]):(g[T*4]=h,g[T*4+1]=E,g[T*4+2]=v),g[T*4+3]=255}y.putImageData(m,0,0);let M=(e-t.bounds.minx)/i.res-c.cc0,S=(t.bounds.maxy-a)/i.res-c.cr0,
C=(o-e)/i.res,R=(a-n)/i.res;return f.imageSmoothingQuality="high",f.drawImage(w,M,S,C,R,0,0,s,r),d}}}function ht(t,e){let n=t*374761393+e*668265263|0;
return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function We(t,e){let n=Math.floor(t),o=Math.floor(e),a=t-n,s=e-o,r=a*a*(3-2*a),i=s*s*(3-2*s);
return(ht(n,o)*(1-r)+ht(n+1,o)*r)*(1-i)+(ht(n,o+1)*(1-r)+ht(n+1,o+1)*r)*i}function Pt(t,e,n=4){let o=0,a=.5,s=1;for(let r=0;r<n;r++)o+=a*We(t*s,e*s),s*=
2.03,a*=.5;return o}function Rn(){let o=[];for(let p=0;p<16;p++)o.push([500300+ht(p,1)*2600,100300+ht(p,2)*2600,160+ht(p,3)*260]);let a=(p,l,w=200)=>o.
some(([y,m,g])=>Math.hypot(p-y,l-m)<g+w),s=(p,l)=>a(p,l,0),r=[501700,101500],i=(p,l)=>{let w=(p-5e5)/1100,y=(l-1e5)/1100,m=150*Pt(w,y)+55*Math.pow(1-Math.
abs(Pt(w*2.1+3,y*2.1,3)*2-1),2)+8*Pt((p-5e5)/120,(l-1e5)/120,3),g=Math.hypot(p-r[0],l-r[1]);if(g<520){let M=Math.pow(1-g/520,1.1)*85;m-=M;let S=Math.floor(
m/8)*8;m=S+(m-S)*.12}return m},c={kind:"demo",name:"DUMMY_DTM (prosedural)",bounds:{minx:5e5,miny:1e5,maxx:503200,maxy:103200},res:1,epsg:32650,nodata:-9999,
spp:1,async heights(p,l,w,y,m,g){let M=new Float32Array(m*g),S=new Uint8Array(m*g),C=(w-p)/(m-1),R=(y-l)/(g-1);for(let T=0;T<g;T++)for(let H=0;H<m;H++){
let h=p+H*C,E=y-T*R;a(h,E)&&(M[T*m+H]=i(h,E),S[T*m+H]=1)}return{h:M,ok:S}}},d={kind:"demo",name:"DUMMY_Ortho (prosedural)",bounds:c.bounds,res:.5,spp:3,
async image(p,l,w,y,m,g){let M=document.createElement("canvas");M.width=m,M.height=g;let S=M.getContext("2d"),C=S.createImageData(m,g),R=C.data,T=(w-p)/
m,H=(y-l)/g;for(let h=0;h<g;h++)for(let E=0;E<m;E++){let v=p+(E+.5)*T,$=y-(h+.5)*H,B=(h*m+E)*4;if(!a(v,$)){R[B]=ot[0],R[B+1]=ot[1],R[B+2]=ot[2],R[B+3]=
255;continue}let z=Pt(v/60,$/60,3),I=We(v/1.5,$/1.5),k=_((Pt(v/400+7,$/400)-.5)*5+(Math.hypot(v-r[0],$-r[1])<560?1:0),0,1),j=[38+45*z+18*I,78+55*z+20*
I,34+22*z+10*I],L=[150+40*I,128+34*I,102+28*I];for(let G=0;G<3;G++)R[B+G]=j[G]*(1-k)+L[G]*k;R[B+3]=255}return S.putImageData(C,0,0),M}},f=(p,l,w)=>{let y=[];
for(let m=0;m<=48;m++)y.push([p+w*Math.cos(m/48*2*Math.PI),l+w*Math.sin(m/48*2*Math.PI)]);return y},u={name:"DUMMY_batas",features:[...o.map(([p,l,w])=>({
jenis:"jamrek",rings:[f(p,l,w)]}))]};return{dtm:c,ortho:d,batas:u,jam:s}}var tt=new x.WebGLRenderer({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});
tt.setPixelRatio(Math.min(devicePixelRatio,1.5));tt.setSize(innerWidth,innerHeight);tt.toneMapping=x.ACESFilmicToneMapping;tt.toneMappingExposure=1;tt.
shadowMap.enabled=!0;tt.shadowMap.type=x.PCFSoftShadowMap;document.body.prepend(tt.domElement);var X=new x.Scene,we=new x.Color("#c9dbe3");X.fog=new x.Fog(
we,700,3800);X.background=we;var Q=new x.PerspectiveCamera(65,innerWidth/innerHeight,.1,12e3);Q.rotation.order="YXZ";var Ke=tt.capabilities.getMaxAnisotropy(),
Hn=(()=>{let e=document.createElement("canvas");e.width=e.height=512;let n=e.getContext("2d"),o=n.createImageData(512,512),a=(r,i,c)=>{let d=Math.floor(
r),f=Math.floor(i),u=r-d,p=i-f,l=u*u*(3-2*u),w=p*p*(3-2*p),y=(m,g)=>ht((m%c+c)%c,(g%c+c)%c);return(y(d,f)*(1-l)+y(d+1,f)*l)*(1-w)+(y(d,f+1)*(1-l)+y(d+
1,f+1)*l)*w};for(let r=0;r<512;r++)for(let i=0;i<512;i++){let c=0,d=.5,f=8;for(let w=0;w<5;w++)c+=d*a(i/512*f,r/512*f,f),f*=2,d*=.5;let u=ht(i,r)*.25,
p=_(.35+c*.55+u,0,1)*255,l=(r*512+i)*4;o.data[l]=p,o.data[l+1]=p,o.data[l+2]=p,o.data[l+3]=255}n.putImageData(o,0,0);let s=new x.CanvasTexture(e);return s.
wrapS=s.wrapT=x.RepeatWrapping,s.anisotropy=8,s})();function pe(t){return t.onBeforeCompile=e=>{e.uniforms.detailMap={value:Hn},e.vertexShader=`varyin\
g vec3 vWPos;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform sampler2D detailMap; varying vec3 vWPos;
`+e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`)},t}{let t=new x.SphereGeometry(9e3,32,16),e=new x.ShaderMaterial({side:x.BackSide,
depthWrite:!1,fog:!1,uniforms:{top:{value:new x.Color("#4f8fcc")},hor:{value:we},sun:{value:new x.Vector3(.45,.62,.35).normalize()}},vertexShader:"var\
ying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 top; unifo\
rm vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); f\
loat s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}"}),n=new x.Mesh(t,e);n.
renderOrder=-1,X.add(n),X.userData.sky=n}X.add(new x.HemisphereLight("#eaf4ff","#5c5240",1.3));var V=new x.DirectionalLight("#fff1d6",2.1);V.castShadow=
!0;V.shadow.mapSize.set(2048,2048);V.shadow.bias=-4e-4;V.shadow.normalBias=.6;Object.assign(V.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,
far:900});var An=new x.Vector3(.45,.62,.35).normalize();X.add(V,V.target);var P=null,W=null,U={base:null,tiles:new Map,active:[],queue:0,loaded:0},bt=(t,e)=>[
t-P.cx,P.cy-e],Tt=(t,e)=>[t+P.cx,P.cy-e],N=256,Et=[{dist:260,seg:128,tex:512},{dist:900,seg:64,tex:256},{dist:2800,seg:32,tex:128}];function $n(t,e,n,o){
let a=Float32Array.from(t),s=Uint8Array.from(e),r=0;for(let i=0;i<e.length;i++)r|=e[i];if(!r)return a;for(let i=0;i<400;i++){let c=0,d=Float32Array.from(
a),f=Uint8Array.from(s);for(let u=0;u<o;u++)for(let p=0;p<n;p++){let l=u*n+p;if(s[l])continue;let w=0,y=0;p>0&&s[l-1]&&(w+=a[l-1],y++),p<n-1&&s[l+1]&&
(w+=a[l+1],y++),u>0&&s[l-n]&&(w+=a[l-n],y++),u<o-1&&s[l+n]&&(w+=a[l+n],y++),y&&(d[l]=w/y,f[l]=1,c++)}if(a.set(d),s.set(f),!c)break}return a}async function Pn(t){
let e=P.dtm.bounds,n=e.maxx-e.minx,o=e.maxy-e.miny,a=Math.max(8,Math.max(n,o)/420),s=Math.ceil(n/a)+1,r=Math.ceil(o/a)+1;t("Membaca DTM ringkas\u2026");
let{h:i,ok:c}=await P.dtm.heights(e.minx,e.miny,e.maxx,e.maxy,s,r),d=1e9,f=-1e9,u=0;for(let z=0;z<i.length;z++)c[z]&&(u++,i[z]<d&&(d=i[z]),i[z]>f&&(f=
i[z]));if(!u)throw new Error("DTM tidak berisi nilai elevasi yang valid.");let p=$n(i,c,s,r),l=n/(s-1),w=o/(r-1);t("Membaca foto udara ringkas\u2026");
let y=2048,m=n>=o?y:Math.round(y*n/o),g=n>=o?Math.round(y*o/n):y,M;P.ortho?M=await P.ortho.image(e.minx,e.miny,e.maxx,e.maxy,m,g):M=Dn(p,c,s,r,d,f,m,g);
let S=new Float32Array(s*r*3),C=new Float32Array(s*r*2);for(let z=0;z<r;z++)for(let I=0;I<s;I++){let k=z*s+I,[j,L]=bt(e.minx+I*l,e.maxy-z*w);S[k*3]=j,
S[k*3+1]=p[k]-.4,S[k*3+2]=L,C[k*2]=I/(s-1),C[k*2+1]=1-z/(r-1)}let R=new Uint32Array((s-1)*(r-1)*6),T=0;for(let z=0;z<r-1;z++)for(let I=0;I<s-1;I++){let k=z*
s+I,j=k+1,L=k+s,G=L+1;R[T++]=k,R[T++]=L,R[T++]=j,R[T++]=j,R[T++]=L,R[T++]=G}let H=new x.BufferGeometry;H.setAttribute("position",new x.BufferAttribute(
S,3)),H.setAttribute("uv",new x.BufferAttribute(C,2)),H.setIndex(new x.BufferAttribute(R,1)),H.computeVertexNormals();let h=new x.CanvasTexture(M);h.colorSpace=
x.SRGBColorSpace,h.anisotropy=Ke;let E=new x.Mesh(H,new x.MeshStandardMaterial({map:h,roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:6}));
X.add(E);let v=new x.Mesh(new x.PlaneGeometry(6e4,6e4),new x.MeshStandardMaterial({color:new x.Color(`rgb(${ot})`),roughness:1}));v.rotation.x=-Math.PI/
2,v.position.y=d-2,X.add(v),U.base={nx:s,ny:r,sx:l,sy:w,h:p,ok:c,zmin:d,zmax:f,canvas:M,mesh:E,cellArea:l*w,nOk:u};let $=Math.ceil(n/N),B=Math.ceil(o/
N);for(let z=0;z<B;z++)for(let I=0;I<$;I++){let k=e.minx+I*N,j=e.miny+z*N,L=Math.floor((k-e.minx)/l),G=Math.ceil((k+N-e.minx)/l),et=Math.floor((e.maxy-
j-N)/w),J=Math.ceil((e.maxy-j)/w),rt=!1;for(let Ht=Math.max(0,et-1);Ht<=Math.min(r-1,J+1)&&!rt;Ht++)for(let it=Math.max(0,L-1);it<=Math.min(s-1,G+1);it++)
if(c[Ht*s+it]){rt=!0;break}if(!rt)continue;let[Xt,Qt]=bt(k+N/2,j+N/2),Rt={key:I+","+z,ti:I,tj:z,e0:k,n0:j,cx:Xt,cz:Qt,lod:-1,want:-1,loading:!1,mesh:null,
h:null,seg:0};U.tiles.set(Rt.key,Rt),U.active.push(Rt)}}function Dn(t,e,n,o,a,s,r,i){let c=document.createElement("canvas");c.width=r,c.height=i;let d=c.
getContext("2d"),f=document.createElement("canvas");f.width=n,f.height=o;let u=f.getContext("2d"),p=u.createImageData(n,o);for(let l=0;l<o;l++)for(let w=0;w<
n;w++){let y=l*n+w,m=y*4;if(!e[y]){p.data[m]=ot[0],p.data[m+1]=ot[1],p.data[m+2]=ot[2],p.data[m+3]=255;continue}let g=(t[y]-a)/Math.max(1,s-a),M=t[Math.
min(y+1,t.length-1)]-t[Math.max(y-1,0)],S=t[Math.min(y+n,t.length-1)]-t[Math.max(y-n,0)],C=_(.8-(M-S)*.02,.4,1.2);p.data[m]=(110+90*g)*C,p.data[m+1]=(140+
40*(1-g))*C,p.data[m+2]=(80+30*g)*C,p.data[m+3]=255}return u.putImageData(p,0,0),d.imageSmoothingEnabled=!0,d.drawImage(f,0,0,r,i),c}function qe(t,e){
let n=U.base,o=P.dtm.bounds,a=_((t-o.minx)/n.sx,0,n.nx-1.001),s=_((o.maxy-e)/n.sy,0,n.ny-1.001),r=a|0,i=s|0,c=a-r,d=s-i,f=i*n.nx+r;return(n.h[f]*(1-c)+
n.h[f+1]*c)*(1-d)+(n.h[f+n.nx]*(1-c)+n.h[f+n.nx+1]*c)*d}function Ln(t,e){let n=P.dtm.bounds,o=U.tiles.get(Math.floor((t-n.minx)/N)+","+Math.floor((e-n.
miny)/N));if(o&&o.h){let a=o.seg,s=N/a,r=a+1,i=_((t-o.e0)/s,0,a-1e-4),c=_((o.n0+N-e)/s,0,a-1e-4),d=i|0,f=c|0,u=i-d,p=c-f,l=f*r+d;return(o.h[l]*(1-u)+o.
h[l+1]*u)*(1-p)+(o.h[l+r]*(1-u)+o.h[l+r+1]*u)*p}return qe(t,e)}var Z=(t,e)=>{let[n,o]=Tt(t,e);return Ln(n,o)};function qt(t,e){let o=(Z(t+2,e)-Z(t-2,e))/
4,a=(Z(t,e+2)-Z(t,e-2))/4;return Math.atan(Math.hypot(o,a))*180/Math.PI}function Vt(t,e){let n=U.base,o=P.dtm.bounds,a=Math.round((t-o.minx)/n.sx),s=Math.
round((o.maxy-e)/n.sy);return a>=0&&s>=0&&a<n.nx&&s<n.ny&&!!n.ok[s*n.nx+a]}var Ve=pe(new x.MeshStandardMaterial({color:"#b9a37f",roughness:1,side:x.DoubleSide,
polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));function Je(t){let e=P.dtm.bounds,n=new Map,o=[];t.forEach((a,s)=>{let r=a.coords,i=[];
for(let f=0;f<r.length-1;f++){let[u,p]=r[f],[l,w]=r[f+1],y=Math.max(1,Math.ceil(Math.hypot(l-u,w-p)/2));for(let m=0;m<y;m++)i.push(u+(l-u)*m/y,p+(w-p)*
m/y)}let c=r[r.length-1];i.push(c[0],c[1]);let d=new Float64Array(i);o.push({P:d,w:a.width||7});for(let f=0;f<d.length;f+=2){let u=Math.floor((d[f]-e.
minx)/N)+","+Math.floor((d[f+1]-e.miny)/N),p=n.get(u);p||(p=new Set,n.set(u,p)),p.add(s)}}),P.roads=o,P.roadBins=n}function zn(t,e,n){let o=P.roadBins&&
P.roadBins.get(t.key);if(!o)return null;let a=N/n,s=n+1,r=t.e0,i=t.n0,c=2,d=(m,g)=>{let M=_((m-r)/a,0,n-1e-4),S=_((i+N-g)/a,0,n-1e-4),C=M|0,R=S|0,T=M-
C,H=S-R,h=R*s+C;return(e[h]*(1-T)+e[h+1]*T)*(1-H)+(e[h+s]*(1-T)+e[h+s+1]*T)*H},f=[],u=[],p=[];for(let m of o){let{P:g,w:M}=P.roads[m],S=[],C=()=>{if(S.
length>=2){let R=f.length/3,T=0;for(let H=0;H<S.length;H++){let[h,E]=S[H],[v,$]=S[Math.max(0,H-1)],[B,z]=S[Math.min(S.length-1,H+1)],I=B-v,k=z-$,j=Math.
hypot(I,k)||1;I/=j,k/=j,H&&(T+=Math.hypot(h-S[H-1][0],E-S[H-1][1]));for(let L of[1,-1]){let G=h-k*M/2*L,et=E+I*M/2*L,[J,rt]=bt(G,et);f.push(J,Math.max(
d(G,et),d(h,E))+.12,rt),u.push(L>0?0:1,T/M)}if(H){let L=R+(H-1)*2;p.push(L,L+1,L+2,L+1,L+3,L+2)}}}S=[]};for(let R=0;R<g.length;R+=2){let T=g[R],H=g[R+
1];T>=r-c&&T<=r+N+c&&H>=i-c&&H<=i+N+c?S.push([T,H]):S.length&&(S.push([T,H]),C())}C()}if(!p.length)return null;let l=new x.BufferGeometry;l.setAttribute(
"position",new x.Float32BufferAttribute(f,3)),l.setAttribute("uv",new x.Float32BufferAttribute(u,2));let w=new Float32Array(f.length);for(let m=1;m<w.
length;m+=3)w[m]=1;l.setAttribute("normal",new x.BufferAttribute(w,3)),l.setIndex(p);let y=new x.Mesh(l,Ve);return y.receiveShadow=!0,y.renderOrder=1,
y}function ge(t){X.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material!==Ve&&(e.material.map&&e.material.map.dispose(),e.
material.dispose())})}async function Cn(t,e){let n=Et[e],o=n.seg,a=o+1,s=t.e0,r=t.n0,[i,c]=await Promise.all([P.dtm.heights(s,r,s+N,r+N,a,a),P.ortho?P.
ortho.image(s,r,s+N,r+N,n.tex,n.tex):null]),d=i.h;for(let h=0;h<a;h++)for(let E=0;E<a;E++){let v=h*a+E;i.ok[v]||(d[v]=qe(s+E*N/o,r+N-h*N/o)-.3)}let f=a*
a+4*a,u=new Float32Array(f*3),p=new Float32Array(f*2),l=P.ortho?null:new Float32Array(f*3),w=N/o,y=(h,E,v,$)=>{let[B,z]=bt(s+E*w,r+N-v*w);u[h*3]=B,u[h*
3+1]=$,u[h*3+2]=z,p[h*2]=E/o,p[h*2+1]=1-v/o};for(let h=0;h<a;h++)for(let E=0;E<a;E++)y(h*a+E,E,h,d[h*a+E]);let m=[];for(let h=0;h<a;h++)m.push([h,0]);
for(let h=0;h<a;h++)m.push([o,h]);for(let h=o;h>=0;h--)m.push([h,o]);for(let h=o;h>=0;h--)m.push([0,h]);let g=[];for(let h=0;h<o;h++)for(let E=0;E<o;E++){
let v=h*a+E,$=v+1,B=v+a,z=B+1;g.push(v,B,$,$,B,z)}let M=a*a,S=[];for(let h=0;h<m.length&&M<f;h++){let[E,v]=m[h];y(M,E,v,d[v*a+E]-6),S.push([v*a+E,M]),
M++}for(let h=0;h<S.length-1;h++){let[E,v]=S[h],[$,B]=S[h+1];g.push(E,v,$,$,v,B)}let C=new x.BufferGeometry;C.setAttribute("position",new x.BufferAttribute(
u.subarray(0,M*3),3)),C.setAttribute("uv",new x.BufferAttribute(p.subarray(0,M*2),2)),C.setIndex(g);let R=new Float32Array(M*3);for(let h=0;h<a;h++)for(let E=0;E<
a;E++){let v=d[h*a+Math.max(0,E-1)],$=d[h*a+Math.min(o,E+1)],B=d[Math.max(0,h-1)*a+E],z=d[Math.min(o,h+1)*a+E],I=($-v)/(((E>0)+(E<o))*w),k=(z-B)/(((h>
0)+(h<o))*w),j=Math.hypot(I,1,k),L=(h*a+E)*3;R[L]=-I/j,R[L+1]=1/j,R[L+2]=-k/j}for(let[h,E]of S)R[E*3]=R[h*3],R[E*3+1]=R[h*3+1],R[E*3+2]=R[h*3+2];C.setAttribute(
"normal",new x.BufferAttribute(R,3));let T;if(c){let h=new x.CanvasTexture(c);h.colorSpace=x.SRGBColorSpace,h.anisotropy=Ke,h.wrapS=h.wrapT=x.ClampToEdgeWrapping,
T=pe(new x.MeshStandardMaterial({map:h,roughness:1,metalness:0}))}else{let h=U.base,E=new x.Color,v=new Float32Array(M*3);for(let $=0;$<M;$++){let B=(u[$*
3+1]-h.zmin)/Math.max(1,h.zmax-h.zmin);E.setRGB(.43+.35*B,.55-.15*B,.31+.1*B,x.SRGBColorSpace),v[$*3]=E.r,v[$*3+1]=E.g,v[$*3+2]=E.b}C.setAttribute("co\
lor",new x.BufferAttribute(v,3)),T=pe(new x.MeshStandardMaterial({vertexColors:!0,roughness:1}))}let H=new x.Mesh(C,T);if(H.receiveShadow=!0,e<=1&&P.roads){
let h=zn(t,d,o);h&&H.add(h)}return{mesh:H,h:d,seg:o}}function jn(t){t.mesh&&(ge(t.mesh),t.mesh=null,t.h=null,t.lod=-1)}var Lt=0,Bn=3;function Bt(){if(!U.
base)return;let t=b.x,e=b.z,o=1+(b.fly?Math.max(0,b.y-Z(t,e)):0)/250,a=[];for(let s of U.active){let r=Math.max(0,Math.hypot(s.cx-t,s.cz-e)-N*.7),i=-1;
for(let c=0;c<Et.length;c++)if(r<Et[c].dist*o){i=c;break}s.want=i,i<0&&s.mesh&&r>Et[Et.length-1].dist*o*1.15&&jn(s),i>=0&&i!==s.lod&&!s.loading&&!(s.failAt&&
performance.now()-s.failAt<8e3)&&a.push([r,s])}a.sort((s,r)=>s[0]-r[0]),U.queue=a.length;for(let[,s]of a){if(Lt>=Bn)break;let r=s.want;s.loading=!0,Lt++,
Cn(s,r).then(i=>{if(Lt--,s.loading=!1,s.want<0){ge(i.mesh);return}let c=s.mesh;s.mesh=i.mesh,s.h=i.h,s.seg=i.seg,s.lod=r,X.add(i.mesh),c&&ge(c),U.loaded++}).
catch(i=>{Lt--,s.loading=!1,s.failAt=performance.now(),console.error("Petak gagal dimuat",s.key,i)})}}function je(t,e){let n=[];for(let o of t.features||
[]){let a=o.geometry;if(!a)continue;let s=o.properties||{},r=String(s.jenis||s.JENIS||s.type||"batas"),i=a.type==="Polygon"?[a.coordinates]:a.type==="\
MultiPolygon"?a.coordinates:[];for(let c of i)n.push({jenis:r,rings:c})}return{name:e,features:n}}function re(t){for(let e of t.features){e.bb=[1e18,1e18,
-1e18,-1e18];for(let[n,o]of e.rings[0])e.bb[0]=Math.min(e.bb[0],n),e.bb[1]=Math.min(e.bb[1],o),e.bb[2]=Math.max(e.bb[2],n),e.bb[3]=Math.max(e.bb[3],o)}
return t.kinds=[...new Set(t.features.map(e=>e.jenis))],t}function Be(t,e,n){let o=!1;for(let a=0,s=t.length-1;a<t.length;s=a++){let[r,i]=t[a],[c,d]=t[s];
i>n!=d>n&&e<(c-r)*(n-i)/(d-i)+r&&(o=!o)}return o}function Me(t,e){if(!P.batas)return null;let n=new Set;for(let o of P.batas.features)t<o.bb[0]||t>o.bb[2]||
e<o.bb[1]||e>o.bb[3]||Be(o.rings[0],t,e)&&!o.rings.slice(1).some(a=>Be(a,t,e))&&n.add(o.jenis);return n}var In=t=>/jamrek/i.test(t)?"#ffdf5a":/buffer/i.
test(t)?"rgba(95,200,255,.8)":/koridor/i.test(t)?"rgba(95,200,255,.45)":/iup/i.test(t)?"#ff4b3e":"#ff9f43",Gn=t=>/jamrek/i.test(t)?"area jamrek":/buffer/i.
test(t)?"buffer 200 m":/koridor/i.test(t)?"koridor jalan":t,b={x:0,z:0,y:0,vy:0,yaw:0,pitch:-.08,fly:!1,onGround:!1},On=1.65,Y={},dt=!1,St=!0,at=!1,ie=!1,
st=!1,ct=!1;addEventListener("keydown",t=>{if(dt){if(t.code==="Tab"){t.preventDefault(),Yt();return}if(Y[t.code]=!0,!(St&&!at))switch(t.code){case"Key\
E":Ee();break;case"KeyR":K("Aksi sulam/pupuk aktif setelah titik tanam dimuat");break;case"KeyF":b.fly=!b.fly,b.vy=0,b.fly&&(b.y+=25),K(b.fly?"\u{1F681} Mode\
 drone \xB7 Space naik, C turun, Shift cepat":"\u{1F6B6} Mode jalan kaki");break;case"KeyG":Ye(b.x,b.z);break;case"KeyM":It();break;case"KeyH":ie=!ie,
document.body.classList.toggle("nohud",ie);break;case"KeyB":Fn();break;case"KeyK":F.auto?(F.auto=!1,kt(0,"manual")):F.level<2?kt(F.level+1,"manual"):(F.
auto=!0,kt(1,"manual"));break;case"KeyV":W&&(W.setVisible(!W.visible),W.update(Q.position,b.fly,!0),K(W.visible?"\u{1F333} Pohon: tampil":"Pohon: semb\
unyi"));break;case"KeyQ":Xe();break;case"BracketRight":case"BracketLeft":K("Prediksi per tahun aktif setelah titik tanam dimuat");break;case"Space":!b.
fly&&b.onGround&&(b.vy=5.2,b.onGround=!1),t.preventDefault();break}}});addEventListener("keyup",t=>{Y[t.code]=!1});addEventListener("blur",()=>{for(let t in Y)
Y[t]=!1});var wt=tt.domElement;function Jt(){try{let t=wt.requestPointerLock&&wt.requestPointerLock();t&&t.catch&&t.catch(()=>be())}catch{be()}}function be(){
at||(at=!0,K("Klik-tahan & geser mouse untuk melihat sekeliling")),ye(!1)}document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===
wt?(at=!1,ye(!1)):!at&&!st&&!ct&&ye(!0)});document.addEventListener("pointerlockerror",be);var xe=!1;wt.addEventListener("mousedown",t=>{if(dt){if(document.
pointerLockElement===wt){t.button===0&&Ee();return}at&&(xe=!0)}});addEventListener("mouseup",()=>xe=!1);wt.addEventListener("contextmenu",t=>t.preventDefault());
addEventListener("mousemove",t=>{let e=document.pointerLockElement===wt;if(!e&&!(at&&xe))return;let n=e?.0022:.004;b.yaw-=t.movementX*n,b.pitch=_(b.pitch-
t.movementY*n,-1.5,1.5)});function ye(t){St=t,A("pause").classList.toggle("show",t&&dt&&!st&&!ct)}A("pause").onclick=()=>Jt();var lt=[],zt=!0;function Ye(t,e){
let n=Z(t,e),o=qt(t,e);if(lt.some(u=>Math.hypot(u.x-t,u.z-e)<2.5)){K("Sudah ada penanda di dekat sini");return}let a=new x.Group;a.position.set(t,n,e);
let s=new x.Mesh(new x.CylinderGeometry(.03,.03,2,6),new x.MeshStandardMaterial({color:"#ddd"}));s.position.y=1,a.add(s);let r=new x.Mesh(new x.PlaneGeometry(
.7,.45),new x.MeshStandardMaterial({color:o>nt?"#e0322b":"#f2c641",side:x.DoubleSide}));r.position.set(.35,1.75,0),a.add(r),a.visible=zt,X.add(a);let[
i,c]=Tt(t,e),d=Me(i,c),f={x:t,z:e,y:n,slope:o,E:i,N:c,obj:a,zone:d&&d.size?[...d].join(", "):"di luar batas",id:"P-"+String(lt.length+1).padStart(2,"0")};
lt.push(f),K(`\u{1F6A9} ${f.id}: lereng ${O(o)}\xB0 ${o>nt?"\u2014 melebihi batas "+nt+"\xB0":"\u2014 masih \u2264 "+nt+"\xB0"}`,o>nt?"bad":"ok")}function Fn(){
zt=!zt,lt.forEach(t=>t.obj.visible=zt),K(zt?"Penanda: tampil":"Penanda: sembunyi")}var yt=null,Ct=null,Dt=new x.Vector3;function Nn(){Q.getWorldDirection(
Dt);let t=Q.position,e=null,n=1e9;for(let o of lt){let a=new x.Vector3(o.x,o.y+1.4,o.z),s=a.clone().sub(t),r=s.length();if(r>8)continue;let i=Dt.angleTo(
s);i>Math.atan2(.7,r)+.05||i+r*.05<n&&(n=i+r*.05,e={kind:"flag",ref:o,p:a})}if(!e)for(let o=.5;o<30;o+=.25){let a=t.x+Dt.x*o,s=t.y+Dt.y*o,r=t.z+Dt.z*o;
if(s<=Z(a,r)+.05){e={kind:"ground",p:new x.Vector3(a,s,r)};break}}return e}function _n(t){return t?t.kind==="flag"?`<b>[E]</b> Periksa penanda <small>${t.
ref.id}</small>`:"<b>[E]</b> Periksa titik tanah":""}function Ee(){let t=yt;if(!t)return;let e;if(t.kind==="flag"){let n=t.ref;e=`<div class="ck">PENA\
NDA</div><h3>${n.id}</h3><div class="cs">${n.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${O(n.E,1)} \xB7 N ${O(n.N,1)}</td></tr><tr><td>Elevasi</td><td>${O(n.y,2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${n.slope>nt?"bad":"ok"}">${O(n.slope)}\xB0</span></td></tr></table>`}else{let n=t.p,[o,a]=Tt(n.x,n.z),
s=qt(n.x,n.z),r=Me(o,a);e=`<div class="ck">TITIK TANAH</div><h3>${O(Z(n.x,n.z),2)} m dpl</h3><div class="cs">${r&&r.size?[...r].join(", "):Vt(o,a)?"di\
 luar batas":"di luar data DTM"}</div><table>
      <tr><td>Koordinat</td><td>E ${O(o,1)} \xB7 N ${O(a,1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${s>nt?"bad":s>15?"warn":"ok"}">${O(s)}\
\xB0</span> (${O(Math.tan(s*Math.PI/180)*100,0)}%)</td></tr>
      <tr><td>Jarak</td><td>${O(Q.position.distanceTo(n),1)} m</td></tr></table><div class="hint">Tekan G untuk menancapkan penanda di posisi berdiri.\
</div>`}Ct=t,A("card").innerHTML=e,A("card").classList.add("show")}function Xe(){Ct=null,A("card").classList.remove("show")}function Qe(){let t=U.base,
e=t.nOk*t.cellArea/1e4,n=lt.filter(a=>a.slope>nt).length,o=`<h2>Laporan \xB7 ${P.site}</h2><div class="cs">${new Date().toLocaleString("id-ID")} \xB7 3D \
Maker Prediction ${Ne}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${P.dtm.name}</td></tr><tr><td>Ortho</td><td>${P.ortho?P.ortho.name:"\u2014"}</td></tr><tr><td>Batas</td><td\
>${P.batas?P.batas.name:"\u2014"}</td></tr>
  <tr><td>Sistem koordinat</td><td>${P.dtm.epsg?"EPSG:"+P.dtm.epsg:"tidak diketahui"}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${O(e,0)} ha</\
td></tr>
  <tr><td>Rentang elevasi</td><td>${O(t.zmin,1)} s.d. ${O(t.zmax,1)} m</td></tr></table>
  <h4>Penanda lapangan (${lt.length}, ${n} melebihi ${nt}\xB0)</h4>`;return o+=lt.length?`<table>${lt.map(a=>`<tr><td>${a.id}</td><td>E ${O(a.E,1)} \xB7 \
N ${O(a.N,1)} \xB7 ${O(a.y,1)} m \xB7 lereng ${O(a.slope)}\xB0 \xB7 ${a.zone}</td></tr>`).join("")}</table>`:'<div class="cs">Belum ada penanda. Tekan\
 G di lapangan.</div>',o}function Un(){let t=document.createElement("div");return t.innerHTML=Qe().replace(/<\/tr>/g,`
`).replace(/<\/td><td>/g,": ").replace(/<\/h[24]>/g,`
`),t.textContent}function Yt(){ct=!ct,A("report").classList.toggle("show",ct),ct?(document.pointerLockElement&&document.exitPointerLock(),A("pause").classList.
remove("show"),A("reportBody").innerHTML=Qe()):at||Jt()}A("reportClose").onclick=()=>Yt();A("reportCopy").onclick=()=>{navigator.clipboard&&navigator.
clipboard.writeText(Un()).then(()=>K("Laporan disalin","ok")).catch(()=>K("Gagal menyalin","bad"))};function K(t,e=""){let n=document.createElement("d\
iv");n.className="toast "+e,n.innerHTML=t,A("toasts").appendChild(n),setTimeout(()=>n.classList.add("out"),3400),setTimeout(()=>n.remove(),3900)}var Ze=A(
"minimap"),ft=Ze.getContext("2d"),pt=A("bigmap"),Wt=pt.getContext("2d");function tn(t,e,n){if(P.roads){t.strokeStyle="rgba(235,215,170,.9)",t.lineWidth=
Math.max(1.2,n*.9);for(let o of P.roads){t.beginPath();for(let i=0;i<o.P.length;i+=8){let[c,d]=e(o.P[i],o.P[i+1]);i?t.lineTo(c,d):t.moveTo(c,d)}let a=o.
P.length,[s,r]=e(o.P[a-2],o.P[a-1]);t.lineTo(s,r),t.stroke()}}if(P.batas){for(let o of P.batas.features){t.strokeStyle=In(o.jenis),t.lineWidth=/buffer|koridor/i.
test(o.jenis)?1:/iup/i.test(o.jenis)?n*1.6:n,t.setLineDash(/iup/i.test(o.jenis)?[8,5]:[]);for(let a of o.rings)t.beginPath(),a.forEach(([s,r],i)=>{let[
c,d]=e(s,r);i?t.lineTo(c,d):t.moveTo(c,d)}),t.stroke()}t.setLineDash([])}}function en(t,e){for(let n of lt){let[o,a]=e(n.E,n.N);t.fillStyle=n.slope>nt?
"#e0322b":"#f2c641",t.fillRect(o-2,a-7,6,4),t.fillStyle="#fff",t.fillRect(o-2,a-7,1,9)}}function nn(t,e,n,o=1){t.save(),t.translate(e,n),t.rotate(-b.yaw),
t.fillStyle="#ff7a1a",t.strokeStyle="#fff",t.lineWidth=2,t.beginPath(),t.moveTo(0,-9*o),t.lineTo(6*o,7*o),t.lineTo(0,3*o),t.lineTo(-6*o,7*o),t.closePath(),
t.fill(),t.stroke(),t.restore()}function Wn(){let t=Ze.width,e=300,n=t/(2*e),o=P.dtm.bounds,a=U.base.canvas,[s,r]=Tt(b.x,b.z);ft.fillStyle=`rgb(${ot})`,
ft.fillRect(0,0,t,t);let i=a.width/(o.maxx-o.minx),c=a.height/(o.maxy-o.miny);ft.drawImage(a,(s-e-o.minx)*i,(o.maxy-r-e)*c,2*e*i,2*e*c,0,0,t,t);let d=(f,u)=>[
(f-s+e)*n,(r-u+e)*n];tn(ft,d,1.5),en(ft,d),nn(ft,t/2,t/2),ft.fillStyle="#fff",ft.font="bold 12px Segoe UI",ft.fillText("U",t/2-4,13)}function ce(t,e){
let n=P.dtm.bounds;return[(t-n.minx)/(n.maxx-n.minx)*pt.width,(n.maxy-e)/(n.maxy-n.miny)*pt.height]}function on(){Wt.drawImage(U.base.canvas,0,0,pt.width,
pt.height),tn(Wt,ce,1.5),en(Wt,ce);let[t,e]=Tt(b.x,b.z),[n,o]=ce(t,e);nn(Wt,n,o,1.3)}function It(){if(st=!st,A("map").classList.toggle("show",st),st){
document.pointerLockElement&&document.exitPointerLock(),A("pause").classList.remove("show");let t=P.dtm.bounds,e=(t.maxx-t.minx)/(t.maxy-t.miny),n=innerWidth*
.86,o=n/e;o>innerHeight*.8&&(o=innerHeight*.8,n=o*e),pt.width=n,pt.height=o,on()}else at||Jt()}pt.addEventListener("click",t=>{let e=pt.getBoundingClientRect(),
n=P.dtm.bounds,o=n.minx+(t.clientX-e.left)/e.width*(n.maxx-n.minx),a=n.maxy-(t.clientY-e.top)/e.height*(n.maxy-n.miny);if(!Vt(o,a)){K("Lokasi itu di l\
uar data DTM","bad");return}ve(o,a),K("\u{1F4CD} Pindah lokasi"),on()});A("mapClose").onclick=()=>It();addEventListener("keydown",t=>{st&&t.code==="Ke\
yM"&&St&&It(),t.code==="Escape"&&(st||ct)&&(st&&It(),ct&&Yt())});function ve(t,e){let[n,o]=bt(t,e);b.x=n,b.z=o,b.vy=0,b.y=Z(n,o)+(b.fly?40:0),Bt()}function Kn(){
let t=(Math.atan2(-Math.sin(b.yaw),Math.cos(b.yaw))*180/Math.PI+360)%360,e={0:"U",45:"TL",90:"T",135:"TG",180:"S",225:"BD",270:"B",315:"BL"},n="",o=100;
for(let a=0;a<360;a+=15){let s=(a-t+540)%360-180;if(Math.abs(s)>o)continue;let r=e[a];n+=`<span style="left:${50+s/o*50}%" class="${r?"L":""}">${r||"\xB7"}\
</span>`}A("compass").innerHTML=n+`<b>${Math.round(t)}\xB0</b>`}var an=[{name:"Rendah",pr:.75,shadow:!1,lod:[170,600,1600],r0:10,l0:25,r1:280,l1:7e3,fog:2200},
{name:"Sedang",pr:1,shadow:!0,map:1024,lod:[220,800,2200],r0:15,l0:40,r1:420,l1:16e3,fog:3e3},{name:"Tinggi",pr:1.5,shadow:!0,map:2048,lod:[260,900,2800],
r0:19,l0:60,r1:560,l1:26e3,fog:3800}],F={level:1,auto:!0,fogFar:3e3,lowT:0,highT:0};try{let t=JSON.parse(localStorage.getItem("3dmp_q")||"null");t&&(F.
level=_(t.level|0,0,2),F.auto=!!t.auto)}catch{}function kt(t,e){F.level=_(t,0,2);let n=an[F.level];tt.setPixelRatio(Math.min(devicePixelRatio,n.pr)),tt.
setSize(innerWidth,innerHeight),V.castShadow!==n.shadow&&(V.castShadow=n.shadow),n.shadow&&V.shadow.mapSize.x!==n.map&&(V.shadow.mapSize.set(n.map,n.map),
V.shadow.map&&(V.shadow.map.dispose(),V.shadow.map=null)),Et.forEach((o,a)=>o.dist=n.lod[a]),W&&(Object.assign(W,{R0:n.r0,lim0:n.l0,R1:n.r1,lim1:n.l1}),
W.update(Q.position,b.fly,!0)),F.fogFar=n.fog,F.lowT=F.highT=0;try{localStorage.setItem("3dmp_q",JSON.stringify({level:F.level,auto:F.auto}))}catch{}e&&
K(`Grafis: ${n.name}${F.auto?" (otomatis)":""}${e==="auto"?" \xB7 disesuaikan dengan kecepatan laptop":""}`)}function qn(t){!F.auto||!dt||St&&!at||(t<
24&&F.level>0?++F.lowT>=3&&kt(F.level-1,"auto"):F.lowT=0,t>55&&F.level<2?++F.highT>=15&&kt(F.level+1,"auto"):F.highT=0)}var Ie=performance.now(),le=0,
de=0,fe=performance.now(),ue=0,Kt=0;function jt(t){let e=Y.ShiftLeft||Y.ShiftRight;Y.ArrowLeft&&(b.yaw+=1.8*t),Y.ArrowRight&&(b.yaw-=1.8*t),Y.ArrowUp&&
(b.pitch=_(b.pitch+1.2*t,-1.5,1.5)),Y.ArrowDown&&(b.pitch=_(b.pitch-1.2*t,-1.5,1.5));let n=0,o=0;Y.KeyW&&(o+=1),Y.KeyS&&(o-=1),Y.KeyA&&(n-=1),Y.KeyD&&
(n+=1);let a=Math.hypot(n,o)||1;n/=a,o/=a;let s=Math.sin(b.yaw),r=Math.cos(b.yaw),i=b.fly?e?120:30:e?9:4.3,c=P.dtm.bounds,[d,f]=bt(c.minx+2,c.miny+2),
[u,p]=bt(c.maxx-2,c.maxy-2);if(b.x=_(b.x+(-s*o+r*n)*i*t,d,u),b.z=_(b.z+(-r*o-s*n)*i*t,p,f),!b.fly&&W){let[m,g]=W.collide(b.x,b.z);b.x=m,b.z=g}let l=Z(
b.x,b.z);b.fly?(Y.Space&&(b.y+=i*.7*t),(Y.KeyC||Y.ControlLeft)&&(b.y-=i*.7*t),b.y=_(b.y,l+.5,l+1500),b.onGround=!1):(b.vy-=18*t,b.y+=b.vy*t,b.y<=l?(l-
b.y<.6?b.y=l:b.y+=(l-b.y)*Math.min(1,t*12),b.vy=0,b.onGround=!0):b.onGround=b.y-l<.05);let w=(n||o)&&b.onGround&&!b.fly;jt.bob=(jt.bob||0)+(w?t*(e?13:
9):0);let y=w?Math.sin(jt.bob)*(e?.06:.035):0;sn(y)}function sn(t=0){Q.position.set(b.x,b.y+(b.fly?0:On)+t,b.z),Q.rotation.set(b.pitch,b.yaw,0),X.userData.
sky.position.copy(Q.position);let e=b.fly?b.y-Z(b.x,b.z):0,n=_(70+e*1.2,70,260),o=Z(b.x,b.z),a=n*2/2048,s=Math.round(b.x/a)*a,r=Math.round(b.z/a)*a;V.
target.position.set(s,o,r),V.position.copy(V.target.position).addScaledVector(An,450),Math.abs(V.shadow.camera.right-n)>5&&(Object.assign(V.shadow.camera,
{left:-n,right:n,top:n,bottom:-n}),V.shadow.camera.updateProjectionMatrix()),X.fog.far=F.fogFar+e*6,X.fog.near=Math.min(700,F.fogFar*.25)+e*2}function Vn(){
yt=Nn(),A("prompt").innerHTML=_n(yt),A("prompt").classList.toggle("show",!!yt&&yt.kind==="flag"),A("cross").classList.toggle("hot",!!yt&&yt.kind==="fl\
ag"),Ct&&Ct.p&&Q.position.distanceTo(Ct.p)>40&&Xe();let[t,e]=Tt(b.x,b.z),n=Z(b.x,b.z),o=qt(b.x,b.z);A("coord").textContent=`E ${O(t,1)} \xB7 N ${O(e,1)}`,
A("elev").textContent=`${O(n,2)} m`+(b.fly?` \xB7 tinggi terbang ${O(b.y-n,0)} m`:""),A("slope").textContent=`${O(o)}\xB0  (${O(Math.tan(o*Math.PI/180)*
100,0)}%)`,A("slopebox").classList.toggle("bad",o>nt),A("slopebox").classList.toggle("warn",o>15&&o<=nt),A("mode").textContent=b.fly?"\u{1F681} Drone":
"\u{1F6B6} Jalan";let a=Me(t,e),s=P.batas&&P.batas.kinds.some(c=>/iup/i.test(c)),r=a?[...a].filter(c=>!/iup/i.test(c)):[];A("where").textContent=(r.length?
"Dalam "+[...new Set(r.map(Gn))].sort().join(" \xB7 "):Vt(t,e)?"Di luar batas":"Di luar data DTM")+(s&&!(a&&[...a].some(c=>/iup/i.test(c)))?" \xB7 \u26A0 luar\
 IUP":""),Kn();let i=W&&W.stats?` \xB7 pohon 3D ${W.stats.near}, jauh ${O(W.stats.imp,0)}`:"";A("load").textContent=(U.queue||Lt?`Memuat petak medan\u2026 \
(${U.queue} antre)`:`Petak termuat: ${U.active.filter(c=>c.mesh).length} dari ${U.active.length}`)+i}function rn(){let t=performance.now(),e=Math.min(
(t-Ie)/1e3,.05);Ie=t,P&&U.base&&(dt&&(!St||at)&&!st&&!ct?jt(e):dt||(b.yaw+=e*.05,sn()),le+=e,le>.25&&(le=0,Bt(),W&&W.update(Q.position,b.fly)),W&&W.tick(
t/1e3),dt&&(Vn(),de+=e,de>.08&&(de=0,Wn()))),ue++;let n=performance.now();n-fe>1e3&&(Kt=Math.round(ue*1e3/(n-fe)),ue=0,fe=n,qn(Kt),A("tag").textContent=
`3D Maker Prediction \xB7 ${Ne} \xB7 ${Kt} FPS \xB7 grafis ${an[F.level].name}${F.auto?" (otomatis)":""} \xB7 K ganti`),tt.render(X,Q),requestAnimationFrame(
rn)}addEventListener("resize",()=>{tt.setSize(innerWidth,innerHeight),Q.aspect=innerWidth/innerHeight,Q.updateProjectionMatrix()});var ut={dtm:null,ortho:null,
batas:null};function ke(t,e){ut[t]=e;let n={dtm:"fDtm",ortho:"fOrtho",batas:"fBatas"}[t];A(n).classList.toggle("ok",!!e),A(n).querySelector(".nm").textContent=
e?`${e.name} \xB7 ${O(e.size/1048576,1)} MB`:"",A("startBtn").disabled=!ut.dtm}document.querySelectorAll(".fi input").forEach(t=>t.addEventListener("c\
hange",()=>{t.files[0]&&ke(t.dataset.k,t.files[0])}));async function Jn(t){if(/\.(geo)?json$/i.test(t.name))return"batas";if(!/\.tiff?$/i.test(t.name))
return null;try{return(await he(t)).spp>=3?"ortho":"dtm"}catch{return null}}addEventListener("dragover",t=>{t.preventDefault(),document.body.classList.
add("dragover")});addEventListener("dragleave",()=>document.body.classList.remove("dragover"));addEventListener("drop",async t=>{if(t.preventDefault(),
document.body.classList.remove("dragover"),!dt)for(let e of t.dataTransfer.files){let n=await Jn(e);n?ke(n,e):K(`${e.name}: format tidak dikenali`,"ba\
d")}});function gt(t){A("busy").classList.add("show"),A("busyMsg").textContent=t}function Ge(){A("busy").classList.remove("show")}var Oe=t=>t.type==="\
Polygon"?[t.coordinates]:t.type==="MultiPolygon"?t.coordinates:[],Yn=t=>t.type==="LineString"?[t.coordinates]:t.type==="MultiLineString"?t.coordinates:
[],mt=null;async function Gt(t,e){try{gt("Membaca data\u2026");let n,o=null,a=null,s,r="File lokal",i=[],c=[];if(t==="demo"){let g=Rn();n=g.dtm,o=g.ortho,
a=re(g.batas),s="Data contoh (dummy)",r="Data contoh"}else if(t==="local"){let g=await he(ut.dtm);if(g.spp!==1)throw new Error("File DTM harus berisi \
1 band elevasi.");if(n=ze(g),ut.ortho){let M=await he(ut.ortho);if(M.spp<3)throw new Error("File ortho harus berisi band RGB.");o=Ce(M),M.epsg&&g.epsg&&
M.epsg!==g.epsg&&K("Peringatan: sistem koordinat ortho berbeda dengan DTM","bad")}ut.batas&&(a=re(je(JSON.parse(await ut.batas.text()),ut.batas.name))),
s=(ut.dtm.name.split(/[_\s.]/)[0]||"Area").toUpperCase()}else{gt(`Membaca daftar file ${e.name} di Drive\u2026`);let g=await De(e),M=g["00_dasar"]||[],
S=M.filter(v=>/\.tiff?$/i.test(v.name)),C=S.find(v=>/dtm|dem/i.test(v.name)),R=S.find(v=>/ortho/i.test(v.name));if(!C)throw new Error(`Folder ${e.name}\
/00_dasar di Drive belum berisi file DTM.`);gt("Membuka DTM dari Drive\u2026"),n=ze(await me(await se(C),C.name,+C.size)),R&&(gt("Membuka foto udara d\
ari Drive\u2026"),o=Ce(await me(await se(R),R.name,+R.size))),gt("Membaca batas, jamrek, jalan, IUP\u2026");let T=[],H=_t(g["02_jamrek"]||[]),h=M.find(
v=>/\.(geo)?json$/i.test(v.name));if(h){let v=je(JSON.parse(new TextDecoder().decode(await oe(h))),h.name);T.push(...v.features.filter($=>!(H.length&&
/jamrek/i.test($.jenis))))}for(let v of H){let $=await Ut(v),B=Le(v.base);c.push(B);for(let z of $.feats)for(let I of Oe(z.geometry))T.push({jenis:"ja\
mrek",period:B.label,rings:I})}for(let v of _t(g["06_pendukung"]||[]).filter($=>/jalan|road/i.test($.base))){let $=await Ut(v);for(let B of $.feats)for(let z of Yn(
B.geometry))z.length>1&&i.push({coords:z,width:+(B.properties.LEBAR_M||B.properties.lebar_m)||7})}let E=mt.kids.find(v=>/^00_umum$/i.test(v.name));if(E)
for(let v of _t(await $t(E.id)).filter($=>/iup|tambang/i.test($.base))){let $=await Ut(v);for(let B of $.feats)for(let z of Oe(B.geometry))T.push({jenis:"\
IUP",rings:z})}a=T.length?re({name:`Drive \xB7 ${xt}/${e.name}`,features:T}):null,s=e.name.toUpperCase(),r="Google Drive";try{localStorage.setItem("3d\
mp_site",e.name)}catch{}}let d=n.bounds;P={dtm:n,ortho:o,batas:a,site:s,source:r,periods:c,cx:Math.round((d.minx+d.maxx)/2),cy:Math.round((d.miny+d.maxy)/
2)},i.length&&Je(i),await Pn(gt);let f=P.cx,u=P.cy,p=a?a.features.filter(g=>/jamrek/i.test(g.jenis)):[];if(p.length){let g=p.reduce((M,S)=>(S.bb[2]-S.
bb[0])*(S.bb[3]-S.bb[1])>(M.bb[2]-M.bb[0])*(M.bb[3]-M.bb[1])?S:M);f=(g.bb[0]+g.bb[2])/2,u=(g.bb[1]+g.bb[3])/2}if(!Vt(f,u)){let g=U.base,M=1e18,S=f,C=u;
for(let R=0;R<g.ny;R++)for(let T=0;T<g.nx;T++)if(g.ok[R*g.nx+T]){let H=d.minx+T*g.sx,h=d.maxy-R*g.sy,E=(H-f)**2+(h-u)**2;E<M&&(M=E,S=H,C=h)}f=S,u=C}gt(
"Menyiapkan pohon\u2026"),W||(W=new Ot(X,tt,Z),await W.build()),kt(F.level),P.trees=W.plantInPolygons(p.length?p:a?a.features.filter(g=>!/buffer|koridor|iup/i.
test(g.jenis)):[],bt,4,"ilustrasi",P.roads),ve(f,u),b.fly=!0,b.y=Z(b.x,b.z)+60,b.pitch=-.35;let l=U.base;A("siteName").textContent=P.site;let w=(g,M)=>`\
<div class="r"><span>${g}</span><span>${M}</span></div>`,y=[...new Map(c.map(g=>[g.key,g])).values()].sort((g,M)=>g.sort-M.sort).map(g=>g.label);A("in\
fo").innerHTML=w("Sumber",r+(q.user&&r==="Google Drive"?` \xB7 ${vt(q.user.emailAddress)}`:""))+w("DTM",`${O(n.res,1)} m \xB7 ${n.epsg?"EPSG:"+n.epsg:
"CRS ?"}`)+w("Ortho",o?`${O(o.res,2)} m`:"tidak ada")+w("Luas berdata",`\xB1${O(l.nOk*l.cellArea/1e4,0)} ha`)+w("Elevasi",`${O(l.zmin,0)} s.d. ${O(l.zmax,
0)} m`)+w("Jamrek",p.length?`${p.length} polygon${y.length?" \xB7 "+vt(y.join(", ")):""}`:"\u2014")+w("Jalan",P.roads?`${P.roads.length} ruas`:"\u2014")+
w("Batas IUP",a&&a.kinds.some(g=>/iup/i.test(g))?"ada":"\u2014")+w("Pohon",P.trees?`${O(P.trees,0)} \xB7 <span class="warn">ilustrasi</span>`:"belum a\
da (perlu batas/titik tanam)"),A("year").innerHTML=[0,1,2,3,4,5].map(g=>`<span class="${g===0?"on":""}">Th-${g}</span>`).join(""),n.epsg&&n.epsg!==32650&&
K(`Sistem koordinat EPSG:${n.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`),gt("Membangun medan 3D\u2026"),Bt();let m=performance.now();
for(;performance.now()-m<2e4;){await new Promise(M=>setTimeout(M,150)),Bt();let g=U.active.filter(M=>M.want===0);if(g.length&&g.every(M=>M.lod===0))break}
Ge(),dt=!0,document.body.classList.remove("pre"),A("start").classList.remove("show"),Jt(),K(`Selamat datang di ${vt(P.site)}. Mulai dari udara (mode d\
rone) \xB7 tekan F untuk turun berjalan`),P.trees&&setTimeout(()=>K("\u{1F333} Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam"),
1500)}catch(n){console.error(n),Ge(),K("Gagal membuka data: "+vt(n.message),"bad")}}var vt=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",
">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),cn=/(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname)||location.hostname==="localhost";cn?He():
A("gMsg").textContent="Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.";async function Fe(){
try{A("gBtn").disabled=!0,A("gMsg").textContent="Menunggu login Google\u2026",await Nt("");let t=await $e();A("gUser").textContent=t.emailAddress,A("g\
Msg").textContent=`Mencari folder "${xt}" di Drive\u2026`,mt=await ae(),A("gMsg").textContent="Pilih site:";let e=null;try{e=localStorage.getItem("3dm\
p_site")}catch{}A("sites").innerHTML=mt.sites.map((n,o)=>`<button class="btn site${n.name===e?" last":""}" data-i="${o}">${vt(n.name)}</button>`).join(
""),A("sites").querySelectorAll("button").forEach(n=>n.onclick=()=>Gt("drive",mt.sites[+n.dataset.i])),A("gBtn").textContent="Ganti akun",A("gBtn").disabled=
!1}catch(t){A("gBtn").disabled=!1,A("gMsg").textContent="Gagal: "+t.message}}A("gBtn").onclick=()=>{if(!cn){K("Buka https://3d-maker-prediction.vercel\
.app untuk login Google","bad");return}mt?(mt=null,A("sites").innerHTML="",Nt("select_account").then(Fe).catch(t=>A("gMsg").textContent="Gagal: "+t.message)):
Fe()};q.onExpired=()=>{A("relogin").classList.add("show")};A("reloginBtn").onclick=async()=>{try{await Nt(""),A("relogin").classList.remove("show"),U.
active.forEach(t=>{t.failAt=0}),K("Login diperbarui","ok")}catch(t){K("Gagal login: "+vt(t.message),"bad")}};A("startBtn").onclick=()=>Gt("local");A("\
demoBtn").onclick=()=>Gt("demo");Q.position.set(0,200,400);Q.lookAt(0,0,0);rn();window.__app={driveTest:async()=>(q.token="test",q.exp=Date.now()+3e6,
q.headers.Authorization="Bearer test",mt=await ae(),mt.sites.map(t=>t.name)),openDrive:t=>Gt("drive",mt.sites[t]),prepRoads:Je,get forest(){return W},
keys:Y,get state(){return{started:dt,paused:St,dragLook:at,mapOpen:st,reportOpen:ct}},player:b,W:U,get D(){return P},step:jt,updateTiles:Bt,hAt:Z,slopeAt:qt,
teleport:ve,placeFlag:Ye,toggleMap:It,toggleReport:Yt,interact:Ee,get fps(){return Kt},openData:Gt,setPicked:ke,scene:X,camera:Q,renderer:tt};
