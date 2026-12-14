import subprocess
EXT=['three','geotiff','@dgreenheck/ez-tree','shpjs','proj4']
IMAP='''<script type="importmap">{"imports":{
"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
"@dgreenheck/ez-tree":"https://cdn.jsdelivr.net/npm/@dgreenheck/ez-tree@1.1.0/build/ez-tree.es.js",
"geotiff":"https://cdn.jsdelivr.net/npm/geotiff@3.0.5/+esm",
"shpjs":"https://cdn.jsdelivr.net/npm/shpjs@6.2.0/+esm",
"proj4":"https://cdn.jsdelivr.net/npm/proj4@2.23.0/+esm"}}</script>'''
def run(args): subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--target=es2020','--log-level=warning']+args,check=True)
run(['--format=esm','--line-limit=150','--outfile=build/app.cdn.js']+[f'--external:{e}' for e in EXT])
run(['--format=iife','--outfile=build/app.js'])
t=open('src/template.html').read().replace('/*KITCSS*/',open('src/kit.css').read())
cdn=t.replace('<script>/*APP*/</script>', IMAP+'\n<script type="module" src="app.js"></script>')
import shutil, os; os.makedirs('public',exist_ok=True); open('public/index.html','w').write(cdn); shutil.copy('build/app.cdn.js','public/app.js')
off=t.replace('/*APP*/',open('build/app.js').read().replace('</script','<\\/script'))
open('build/index.html','w').write(cdn); open('build/offline.html','w').write(off)
print('cdn',len(cdn)//1024,'KB · offline',len(off)//1024,'KB')
