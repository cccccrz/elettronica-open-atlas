#!/usr/bin/env python3
"""Dependency-free early guard for Atlas content-only candidates; not release QA."""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path
import subprocess
import sys
import time


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def read_assignment(root, filename, name):
    text = (root / 'assets' / filename).read_text(encoding='utf-8')
    marker = f'window.{name} = '
    require(marker in text, f'missing assignment: {filename}:{name}')
    before, _, payload = text.partition(marker)
    def no_duplicate_keys(pairs):
        obj={}
        for k,v in pairs:
            require(k not in obj, f'duplicate JSON key: {filename}:{k}')
            obj[k]=v
        return obj
    payload=payload.lstrip()
    def reject_constant(value):
        raise ValueError(f'non-standard JSON constant: {filename}:{value}')
    def finite_float(value):
        v=float(value)
        require(math.isfinite(v), f'non-finite JSON number: {filename}')
        return v
    obj,end=json.JSONDecoder(object_pairs_hook=no_duplicate_keys,parse_constant=reject_constant,parse_float=finite_float).raw_decode(payload)
    if name=='ATLAS_FOCUS':
        require(not before.strip() and payload[end:].strip()==';', 'focus is not exactly one JSON assignment')
        require(isinstance(obj,dict) and set(obj)=={'chapters','diagrams'}, 'unexpected focus top-level keys')
    return obj


def unique(items, name):
    require(len(items) == len(set(items)), f'duplicate {name}')
    return set(items)


def validate_code_titles(pilot, focus, legacy):
    """Match the reader's chapter-content precedence; route keys use exact titles."""
    effective = {c['chapterId']: c for c in [pilot, *focus['chapters']]}
    for c in legacy['chapters']:
        # Existing chapters retain their original code list when legacy lessons merge in.
        effective.setdefault(c['chapterId'], c)
    groups = count = 0
    for chapter_id, c in effective.items():
        if 'codingExamples' not in c:
            continue
        examples = c['codingExamples']
        require(isinstance(examples, list), f'codingExamples must be a list: {chapter_id}')
        titles = []
        for example in examples:
            title = example.get('title') if isinstance(example, dict) else None
            require(isinstance(title, str) and bool(title.strip()),
                    f'coding example title must be a nonempty string: {chapter_id}')
            # encodeURIComponent cannot route unpaired UTF-16 surrogates.
            title.encode('utf-8')
            titles.append(title)
        unique(titles, f'coding example title in chapter {chapter_id}')
        groups += bool(titles)
        count += len(titles)
    return {'code_groups': groups, 'coding_examples': count}


def code_title_preflight(root):
    focus = read_assignment(root, 'focus-content.js', 'ATLAS_FOCUS')
    legacy = read_assignment(root, 'legacy-content.js', 'ATLAS_LEGACY_CONTENT')
    pilot = read_assignment(root, 'pilot-content.js', 'ATLAS_PILOT')
    return validate_code_titles(pilot, focus, legacy)


def inventory(root):
    sources = [('focus-content.js', 'ATLAS_FOCUS'), ('legacy-content.js', 'ATLAS_LEGACY_CONTENT'),
               ('pilot-content.js', 'ATLAS_PILOT'), ('catalog.js', 'PUBLIC_LESSONS'), ('taxonomy.js', 'ATLAS_FULL')]
    focus, legacy, pilot, catalog, taxonomy = [read_assignment(root, f, n) for f,n in sources]
    chapters = [c for d in taxonomy['domains'] for s in d['subjects'] for c in s['chapters']]
    unique([c['id'] for c in chapters], 'taxonomy chapter ID')
    canonical = unique([t['id'] for c in chapters for t in c['topics']], 'taxonomy topic ID')
    locations = {t.get('existingId', t['id']): c['id'] for c in chapters for t in c['topics']}
    numbering={t.get('existingId',t['id']):f'{ci:02}.{ti:02}' for d in taxonomy['domains'] for sub in d['subjects'] for ci,c in enumerate(sub['chapters'],1) for ti,t in enumerate(c['topics'],1)}
    require(len(locations) == len(canonical), 'canonical/existingId collision')
    catalog_ids = unique([x['id'] for x in catalog], 'catalog ID')
    validate_code_titles(pilot, focus, legacy)
    author_chapters = [pilot, *focus['chapters'], *legacy['chapters']]
    unique([c['chapterId'] for c in focus['chapters']], 'focus chapter ID')
    unique([c['chapterId'] for c in legacy['chapters']], 'legacy chapter ID')
    authored_ids = unique([x['id'] for c in author_chapters for x in c['lessons']], 'authored ID')
    require(all(x['id'] in catalog_ids for c in legacy['chapters'] for x in c['lessons']), 'legacy ID absent from catalog')
    readable = catalog_ids | authored_ids
    require(readable <= set(locations), 'readable ID not in canonical taxonomy')
    for c in author_chapters:
        for x in c['lessons']:
            require(locations.get(x['id']) == c['chapterId'], f'wrong canonical chapter for {x["id"]}')
            sections = x.get('sections', [])
            # Existing legacy may have implicit section numbers. Explicit values must remain unique.
            unique([s['number'] for s in sections if s.get('number')], f'section number in {x["id"]}')
    for c in chapters:
        for t in c['topics']:
            if t['status'] == 'existing':
                require(t.get('existingId',t['id']) in readable, f'existing topic lacks readable content: {t["id"]}')
        for a in c.get('aliases', []):
            require(a['existingId'] in readable, f'broken alias: {a["existingId"]}')
    # The current app merges generated, legacy and built-in diagrams in that order.
    app=(root/'assets/app.js').read_text(encoding='utf-8');start=app.index('const diagrams = {');end=app.index('\n};',start)
    builtins=set(re.findall(r'^  (\w+):\{caption:', app[start:end], re.M))
    require(bool(builtins), 'cannot identify built-in diagram keys for current app')
    reserved=set(legacy['diagrams']) | builtins | {x.get('diagram') for x in catalog if x.get('diagram')}
    return {'focus':focus, 'numbering':numbering,'reserved_diagrams':reserved, 'readable':readable, 'planned':len(canonical)-len(readable),
            'canonical':len(canonical), 'complete':sum(all(t.get('existingId',t['id']) in readable for t in c['topics']) for c in chapters)}


def runtime_hashes(root):
    # Compare every tracked/extracted file, including root and docs; exclude only Git metadata.
    result={}
    for p in sorted(root.rglob('*')):
        rel=p.relative_to(root)
        if rel.parts[0]=='.git': continue
        require(not p.is_symlink(), f'symbolic link outside guard scope: {rel}')
        if p.is_file(): result[rel.as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
        elif not p.is_dir():raise ValueError(f'non-regular file: {rel}')
    return result


def validate(base, candidate, scope, expected_ids):
    h1,h2=runtime_hashes(base),runtime_hashes(candidate)
    changed={p for p in set(h1)|set(h2) if h1.get(p)!=h2.get(p)}
    require(changed <= {'index.html','assets/focus-content.js'}, f'not a content-only change: {sorted(changed)}')
    require('assets/focus-content.js' in changed, 'expected focus-content change missing')
    before, after = inventory(base), inventory(candidate)
    # The only permissible HTML change is the focus cache token. Other HTML, app, style and assets need escalation.
    token=re.compile(r'(<script defer src="\./assets/focus-content\.js\?v=)([A-Za-z0-9._-]+)("></script>)')
    bhtml=(base/'index.html').read_bytes().decode('utf-8');chtml=(candidate/'index.html').read_bytes().decode('utf-8')
    btoken=token.findall(bhtml);ctoken=token.findall(chtml)
    require(len(btoken)==len(ctoken)==1, 'invalid focus cache token or script tag')
    require(btoken[0][1]!=ctoken[0][1], 'focus cache token not advanced')
    require(token.sub(r'\1TOKEN\3',bhtml)==token.sub(r'\1TOKEN\3',chtml), 'index.html changed outside focus cache token')
    old={c['chapterId']:c for c in before['focus']['chapters']}
    new={c['chapterId']:c for c in after['focus']['chapters']}
    actual={c for c in set(old)|set(new) if old.get(c)!=new.get(c)}
    require(actual == scope, f'chapter scope mismatch: actual={sorted(actual)}, expected={sorted(scope)}')
    require(set(old)<=set(new), 'existing focus chapter removed')
    require([c for c in new if c in old]==list(old), 'existing chapter order changed')
    require(before['readable']<=after['readable'], 'existing readable topics removed')
    actual_ids=after['readable']-before['readable']
    require(actual_ids==expected_ids, f'new ID mismatch: actual={sorted(actual_ids)}, expected={sorted(expected_ids)}')
    oldd,newd=before['focus']['diagrams'],after['focus']['diagrams']
    allow={x.get('diagram') for c in scope for x in new[c]['lessons']}
    dchanged={d for d in set(oldd)|set(newd) if oldd.get(d)!=newd.get(d)}
    outside={x.get('diagram') for c in new if c not in scope for x in new[c]['lessons']}
    require(not dchanged & outside, f'shared diagram changed outside scope: {sorted(dchanged & outside)}')
    require(not dchanged & after['reserved_diagrams'], f'focus diagram collides with existing legacy or built-in key: {sorted(dchanged & after["reserved_diagrams"])}')
    require(dchanged<=allow and set(oldd)<=set(newd), f'diagram scope mismatch: {sorted(dchanged-allow)}')
    for c in scope:
        for l in new[c]['lessons']:
            n=after['numbering'][l['id']]
            require(l.get('number')==n, f'invalid lesson number: {l["id"]}')
            effective=[x.get('number') or f'{n}.{i:02}' for i,x in enumerate(l.get('sections',[]),1)]
            require(effective==[f'{n}.{i:02}' for i in range(1,len(effective)+1)], f'invalid effective section number: {l["id"]}')
            if l.get('diagram'):
                require(l['diagram'] in newd, f'missing diagram: {l["id"]}')
    for p in sorted(changed):
        if p.endswith('.js'):
            subprocess.run(['node','--check',str(candidate/p)],check=True,capture_output=True,text=True)
    return {'changed_paths':sorted(changed), 'chapter_scope':sorted(actual), 'new_ids':sorted(actual_ids),
            'baseline':{k:len(before[k]) if k=='readable' else before[k] for k in ('readable','complete','planned','canonical')},
            'candidate':{k:len(after[k]) if k=='readable' else after[k] for k in ('readable','complete','planned','canonical')}}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path);p.add_argument('--candidate',type=Path,required=True)
    p.add_argument('--chapter',action='append');p.add_argument('--new-id',action='append',default=[])
    p.add_argument('--code-titles-only',action='store_true',help='validate runnable-example route titles across the candidate, including mixed UI releases')
    a=p.parse_args();started=time.perf_counter()
    if not a.code_titles_only and (a.base is None or not a.chapter):
        p.error('--base and --chapter are required unless --code-titles-only is used')
    try:
        result=code_title_preflight(a.candidate) if a.code_titles_only else validate(a.base,a.candidate,set(a.chapter),set(a.new_id))
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as e:
        print(json.dumps({'status':'FAIL','detail':str(e)},ensure_ascii=False));return 1
    print(json.dumps({'status':'PASS','seconds':round(time.perf_counter()-started,4),**result},ensure_ascii=False));return 0

if __name__=='__main__':sys.exit(main())
