"""Run with Python + PyMuPDF and ffmpeg. All generated material stays in ignored folders."""
from pathlib import Path
import pymupdf as pdf,sys,subprocess,json,re
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Desktop/计组复习'
out=Path(__file__).resolve().parents[1]/'slides'
def render(f,k,width):
 d=pdf.open(f); folder=out/k;folder.mkdir(exist_ok=True,parents=True)
 for i,p in enumerate(d,1):
  dest=folder/f'page-{i:03}.jpg'
  if not dest.exists():
   s=width/p.rect.width;p.get_pixmap(matrix=pdf.Matrix(s,s)).save(dest,jpg_quality=88)
 return len(d)
papers=[]
for f in sorted((root/'计组试卷'/'计组').glob('*.pdf'),reverse=True):
 if re.match(r'^(2[1-5]-2[2-6])',f.name) and '框架' not in f.name:
  k=f'exam{len(papers)}';papers.append(dict(key=k,label=f.stem,count=render(f,k,1450)))
(out/'papers.json').write_text(json.dumps(papers,ensure_ascii=False))
for f in root.glob('*.pdf'):
 if 'temp' in f.name:continue
 k='ch6' if '第六' in f.name else 'ch'+f.name[9]+('_prep' if '预备' in f.name else '')
 print(k,render(f,k,1680),flush=True)
for name,part,start,end in [('asm','前',0,94),('float','前',94,331),('core','前',331,592),('pipe','后',405,501),('load','后',690,739),('predict','后',958,1031),('cache','后',1101,1175),('vm','后',1991,2059),('scope','后',2235,2325),('level','后',2424,2446)]:
 subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(start),'-i',str(next(root.glob('*'+part+'半段*.m4a'))),'-t',str(end-start),'-c:a','libmp3lame','-b:a','80k',str(out/(name+'.mp3'))],check=True)
