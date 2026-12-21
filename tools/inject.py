#!/usr/bin/env python3
"""Injecte les sources src/lv-*.{js,css} dans studio/index.html (entre marqueurs)."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=os.path.join(R,'studio','index.html')
s=open(P,encoding='utf-8').read()
rd=lambda f:open(os.path.join(R,'src',f),encoding='utf-8').read().strip()
def put(tag,content,anchor_before=None,anchor_after=None,start=0,css=False):
    global s
    a,b=(f'/*{tag}*/',f'/*/{tag}*/')
    if a in s:
        i=s.index(a);j=s.index(b,i)+len(b)
        s=s[:i]+a+'\n'+content+'\n'+b+s[j:];return
    if anchor_before:
        i=s.index(anchor_before,start);s=s[:i]+a+'\n'+content+'\n'+b+'\n'+s[i:]
    else:
        i=s.index(anchor_after,start)+len(anchor_after);s=s[:i]+'\n'+a+'\n'+content+'\n'+b+s[i:]
t0=s.index('id="tpl"')
for name in ['lv-core.js','lv-editor.js','lv-studio.js','lv.css']:
    if '</script' in rd(name).lower(): sys.exit('interdit: </script dans '+name)
tpl_style_end=s.index('</style>',t0)
put('LV-CSS',rd('lv.css'),anchor_before='</style>',start=t0)
t0=s.index('id="tpl"')
put('LV-CORE',rd('lv-core.js')+'\n'+rd('lv-reader.js'),anchor_before='function build(){',start=t0)
t0=s.index('id="tpl"')
put('LV-ED',rd('lv-editor.js')+'\nif(D.__lvedit){lvEditor();return}',anchor_before='if(PV&&PV.lvp>=0',start=t0)
t0=s.index('id="tpl"');st=s.index('<\\/script>',t0)
put('LV-STUDIO',rd('lv-studio.js'),anchor_after='$("#pvModal").onclick=ev=>{if(ev.target===$("#pvModal"))$("#pvClose").click()};',start=st)
open(P,'w',encoding='utf-8').write(s);print('injecté')
