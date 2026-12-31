"""Assemble the single-file site: python3 build.py  ->  dist/index.html"""
import json,pathlib
r=pathlib.Path(__file__).parent
read=lambda p:(r/p).read_text(encoding='utf-8')
data=''.join(f'const {n}={read(f"data/{f}.json")};\n' for n,f in [('SOURCES','sources'),('PROVINCES','provinces'),('EVENTS','events')])
js=data+read('src/data.js')+read('src/content.js')+read('src/app.js')
html=read('src/index.html').replace('/*CSS*/',read('src/styles.css')).replace('/*JS*/',js.replace('</script','<\\/script'))
(r/'dist').mkdir(exist_ok=True);(r/'dist/index.html').write_text(html,encoding='utf-8')
print(len(html))
