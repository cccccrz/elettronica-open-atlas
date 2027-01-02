#!/usr/bin/env python3
"""Run the early guard against actual before/after snapshots with deliberate regressions."""
import argparse, importlib.util, json, shutil, tempfile, time
from pathlib import Path
spec=importlib.util.spec_from_file_location('fast',Path(__file__).with_name('verify-fast.py'))
fast=importlib.util.module_from_spec(spec);spec.loader.exec_module(fast)
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',type=Path,required=True);p.add_argument('--candidate',type=Path,required=True);a=p.parse_args()
# Derive only the historical pilot's fixed independent acceptance scope, never from mutated files.
scope={'parallel-threads','statistics-simulation'}
ids={'parallel-threads-openmp','parallel-threads-race','parallel-threads-affinity','statistics-simulation-monte-carlo','statistics-simulation-bootstrap','statistics-simulation-cross-validation','statistics-simulation-uncertainty'}
result=[]
for i in range(5):
    start=time.perf_counter();r=fast.validate(a.base,a.candidate,scope,ids);assert r['candidate']=={'readable':335,'complete':74,'planned':747,'canonical':1082};result.append({'name':'real R32→R33','seconds':round(time.perf_counter()-start,4),'status':'PASS'})

def alter_focus(root, change):
    path=root/'assets/focus-content.js';obj=fast.read_assignment(root,'focus-content.js','ATLAS_FOCUS');change(obj);path.write_text('window.ATLAS_FOCUS = '+json.dumps(obj,ensure_ascii=False)+';\n',encoding='utf-8')

def mutate(name, action, expected):
    with tempfile.TemporaryDirectory() as d:
        target=Path(d)/'candidate';shutil.copytree(a.candidate,target);action(target)
        try:fast.validate(a.base,target,scope,ids)
        except ValueError as e:
            assert expected in str(e),(name,expected,str(e));result.append({'name':name,'status':'REJECTED','detail':str(e)})
        else:raise AssertionError(f'false pass: {name}')

mutate('duplicate authored ID',lambda r:alter_focus(r,lambda o:o['chapters'][-1]['lessons'].append(o['chapters'][-1]['lessons'][0])), 'duplicate authored ID')
mutate('canonical ID moved',lambda r:alter_focus(r,lambda o:o['chapters'][-2]['lessons'].append(o['chapters'][-1]['lessons'].pop())), 'wrong canonical chapter')
mutate('existing chapter silently edited',lambda r:alter_focus(r,lambda o:o['chapters'][0].update(intro='unapproved edit')), 'chapter scope mismatch')
mutate('new topic omitted',lambda r:alter_focus(r,lambda o:o['chapters'][-1]['lessons'].pop()), 'new ID mismatch')
mutate('new diagram removed',lambda r:alter_focus(r,lambda o:o['diagrams'].pop(o['chapters'][-1]['lessons'][-1]['diagram'])), 'missing diagram')
mutate('runtime app changed',lambda r:(r/'assets/app.js').write_text('unexpected change'), 'not a content-only change')
mutate('stale cache token',lambda r:shutil.copyfile(a.base/'index.html',r/'index.html'), 'focus cache token not advanced')
mutate('HTML unrelated edit',lambda r:(r/'index.html').write_text((r/'index.html').read_text()+'<!--unapproved-->'), 'index.html changed outside')
def append_focus(r, text):
    p=r/'assets/focus-content.js';p.write_text(p.read_text(encoding='utf-8')+text,encoding='utf-8')
mutate('trailing executable assignment',lambda r:append_focus(r,'\nwindow.ATLAS_FOCUS = {chapters:[], diagrams:{}};\n'), 'exactly one JSON assignment')
mutate('unexpected root asset',lambda r:(r/'unexpected.html').write_text('unexpected'), 'not a content-only change')
mutate('unknown focus top key',lambda r:alter_focus(r,lambda o:o.update(extra=True)), 'unexpected focus top-level keys')
def section_collision(obj):
    s=obj['chapters'][-1]['lessons'][0]['sections'];s[0]['number']=s[1]['number'];s[1].pop('number')
mutate('explicit/implicit section collision',lambda r:alter_focus(r,section_collision), 'invalid effective section number')
def diagram_shadow(obj):
    l=obj['chapters'][-1]['lessons'][0];obj['diagrams']['complex']=obj['diagrams'].pop(l['diagram']);l['diagram']='complex'
mutate('built-in diagram collision',lambda r:alter_focus(r,diagram_shadow), 'collides with existing legacy or built-in')
def duplicate_json_key(r):
    p=r/'assets/focus-content.js';t=p.read_text();p.write_text(t.replace('"chapters": [','"chapters": [], "chapters": [',1))
mutate('duplicate JSON key',duplicate_json_key,'duplicate JSON key')
mutate('nonstandard JSON NaN',lambda r:alter_focus(r,lambda o:o['chapters'][-1]['lessons'][0].update(title=float('nan'))),'non-standard JSON constant')
def malformed_token(r):
    p=r/'index.html';p.write_text(p.read_text().replace('focus-r33-1','abc\nxyz'))
mutate('malformed token',malformed_token,'invalid focus cache token')
print(json.dumps(result,ensure_ascii=False,indent=2))
