#!/usr/bin/env python3
"""Régénère index.html (autonome) à partir de css/style.css et js/*.js. Usage: python3 build.py"""
import re,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ORDER=['data','save','tuto','audio','art','decor','decor2','decor3','mobkit','bosskit','weaponart','itemart','mobart','bossart','hero','inv','weapons','succes','shop','explore','game','postfx','render','cine3d','bosscin','fins','bestiaire','ui']
ref='index.html'
head=None
if os.path.exists('head.html'): head=open('head.html',encoding='utf8').read()
else:
    h=open(ref,encoding='utf8').read()
    head=h[:h.index('<script>/* data.js */')]
    head=head.replace(head[head.index('<style>')+7:head.index('</style>')],'@@CSS@@')
    open('head.html','w',encoding='utf8').write(head)
css=open('style.css',encoding='utf8').read().rstrip('\n')
out=head.replace('@@CSS@@',css)+'<script>'
for n in ORDER:
    c=open('%s.js'%n,encoding='utf8').read()
    if not c.endswith('\n'): c+='\n'
    out+=('/* %s.js */\n'%n if n!='decor' else '')+c
out+='\n</script></body></html>\n'
open('index.html','w',encoding='utf8').write(out)
print('index.html',len(out))
