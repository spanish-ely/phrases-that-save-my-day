import re,json,sys
OVR2={"Fall is my favorite season.":("be","is"),"It had never been so hot in April.":("be","been"),"I'm soaked to the skin.":("be","I'm")}
OVR={"Go over budget.":("go","Go"),"It's cheaper in the long run.":("be","It's"),"Let me sleep on it.":("sleep","sleep"),"Do the laundry.":("do","Do"),"It costs an arm and a leg!":("cost","costs"),"We've touched down.":("touch down","touched"),"It scared me to death.":("scare","scared"),"Let's split the bill.":("split","split"),"Grab a bite.":("grab","Grab")}
PVO={"Go straight ahead.":("go","Go"),"Are you coming to the party?":("come","coming"),"It comes in three flavors.":("come","comes"),"When push comes to shove…":("come","comes"),"The package must have come while I was out.":("come","come"),"They could have come to the party.":("come","come"),"If I hadn't come to this country, I wouldn't have met you.":("come","come"),"Look on the bright side.":("look","Look"),"I'd rather you didn't look at me like that.":("look at","look"),"The kids turned the house upside down.":("turn","turned"),"Don't turn your back on your friends.":("turn","turn"),"It's my turn to pay.":("be","It's"),"It's your turn.":("be","It's"),"At every turn.":("",""),"Speak in turn, please.":("",""),"He did a U-turn.":("do","did"),"Don't make a mountain out of a molehill.":("make","make"),"Put your back into it!":("put","Put"),"It put me on the spot.":("put","put"),"I'd rather you didn't put me on the spot.":("put","put"),"Let's put it on hold.":("put","put"),"Put two and two together.":("put","Put"),"Can you put me in touch with her?":("put","put"),"I might have put it in another drawer.":("put","put"),"He puts his ideas across clearly.":("put across","puts"),"The river runs through the city.":("run","runs"),"She runs circles around me in math.":("run","runs"),"Run for your life!":("run","Run"),"He might have gone out without his phone.":("go out","gone"),"It took us hours to take the bed apart.":("take apart","take"),"We turned the garage into an office.":("turn into","turned"),"This wine goes well with fish.":("go with","goes"),"She looked right through me.":("look through","looked"),"I got ripped off.":("get","got")}
OVR2.update({"This sucks.":("suck","sucks"),"Fuck! I hit my head.":("hit","hit"),"This costs a hell of a lot.":("cost","costs"),"Are you fucking kidding me?":("kid","kidding"),"Kiss my ass!":("kiss","Kiss"),"I often go by bus.":("go","go"),"I don't often watch TV.":("watch","watch"),"I rarely drive at night.":("drive","drive"),"In summer, we often go to the beach.":("go","go"),"You're always complaining!":("complain","complaining"),"I'm going to practice every day.":("practice","practice"),"Have you ever been to London?":("be","been"),"Hardly ever does he admit he's wrong.":("admit","admit"),"Did you listen to the teacher?":("listen to","listen"),"It depends on the weather.":("depend on","depends"),"I did it by accident.":("do","did"),"He did it on purpose.":("do","did"),"I don't like being laughed at.":("laugh at","laughed")})
PV_IDS=['get','take','put','go','come','look','turn','give','make','break','run']
V={}
def s_form(w):
    if w=='have': return 'has'
    if re.search(r'(s|sh|ch|x|z|o)$',w): return w+'es'
    if re.search(r'[^aeiou]y$',w): return w[:-1]+'ies'
    return w+'s'
def ing_form(w,d):
    if w.endswith('ie'): return w[:-2]+'ying'
    if d: return w+w[-1]+'ing'
    if w.endswith('e') and not re.search(r'(ee|ye|oe)$',w): return w[:-1]+'ing'
    return w+'ing'
for line in open('verbs.txt',encoding='utf-8'):
    if not line.strip(): continue
    k,p,pp,es,c,fl,subj=line.rstrip('\n').split('|')
    head,_,part=k.partition(' ')
    suf=(' '+part) if part else ''
    V[k]=dict(b=k,s=s_form(head)+suf,p=p,pp=pp,ing=ing_form(head,'d' in fl)+suf,es=es,c=c,st='s' in fl,subj=subj,pv='p' in fl)
FORM={}
for k,v in V.items():
    if v['pv']: continue
    part=k.split(' ')[1:]
    for kind,f in (('b',v['b']),('s',v['s']),('p',v['p']),('pp',v['pp']),('ing',v['ing'])):
        FORM.setdefault(f.split(' ')[0],[]).append((k,kind,part))
BE={'am','is','are','was','were','be','been','being',"i'm","you're","we're","they're","he's","she's","it's","there's","that's","what's","isn't","hasn't"}
BE_PURE=BE-{"hasn't"}
MODAL={"i'd","we'd","you'd","he'd","she'd","they'd",'rather','might','may',"we'll",'do','does','did',"don't","doesn't","didn't",'will',"won't",'would',"wouldn't",'can',"can't",'could',"couldn't",'should',"shouldn't",'must',"i'll","you'll","they'll","i've","it'll",'not','never','already','also','usually','always','just','really','still','ever','please','and','to','let',"let's",'i','you','we','they','he','she','it','someone','people','kids','children','dad','mom','sometimes','currently','once','then'}
DET={'the','a','an','my','your','our','his','her','their','this','that','these','those','some','any','more','of','no','one','two','three','cold','hot','free','first','next','every','each','what','which','whole','for','at','in','on','with','new','nice','big','great'}
PRON=('it','me','you','him','her','us','them','this','that','himself','herself','myself','things')
UNSAFE_SPLIT={'on','in','to','for','with','at','into','through','across','by','about','after','up to','out of'}
def head_forms(head):
    v=V[head]; return {v['b'],v['s'],v['p'],v['pp'],v['ing']}
def detect_head(en,head):
    forms=sorted(head_forms(head),key=len,reverse=True)
    m=re.search(r"\b("+"|".join(map(re.escape,forms))+r")\b",en,re.I)
    if not m: return detect(en)
    rest=re.findall(r"[a-zA-Z'-]+",en[m.end():].lower())
    best=head
    for key in sorted((k for k in V if k.startswith(head+' ')),key=lambda k:-len(k)):
        part=key.split(' ')[1:]
        if rest[:len(part)]==part: best=key;break
        if len(part)==1:
            p0=part[0]
            if rest[:1] and rest[0] in PRON and p0 in rest[1:2]: best=key;break
            if p0 not in UNSAFE_SPLIT and p0 in rest[1:4]: best=key;break
            if rest and rest[-1]==p0 and len(rest)<=4: best=key;break
    return best,m.group(1)
def detect(en):
    toks=[];starts=set()
    for cl in re.split(r"[,.;?!]",en.lower()):
        w=re.findall(r"[a-zA-Z']+",cl)
        if w: starts.add(len(toks)); toks+=w
    AUXW={'do','does','did','can','could','will','would','should','must'}
    aux=False
    for i,t in enumerate(toks):
        prev=toks[i-1] if i not in starts else ''
        if i in starts: aux=False
        if t in AUXW: aux=True
        if t in ('do','does','did') and i+1<len(toks) and toks[i+1] in ('you','i','we','they','he','she','it','your','the','this'): continue
        nxt=toks[i+1] if i+1<len(toks) else ''
        if t in BE_PURE or t in ('have','has','had'):
            if t in ('have','has','had'):
                if nxt in ('to','been'): continue
                if prev in ('could','should','must','might','may','would','will',"i'll","we'll","you'll","they'll","won't","shouldn't","couldn't","wouldn't"): continue
                ahead=toks[i+1:i+4]
                if i in starts and any(any(kind=='pp' for (_,kind,_) in FORM.get(a,[])) for a in toks[i+1:i+7]): continue
                if any(any(kind=='pp' for (_,kind,_) in FORM.get(a,[])) and a not in ('a',) for a in ahead) and not any(a in DET for a in ahead[:1]):
                    continue
                return 'have',t
            continue
        if t=='rather': continue
        if t=='going' and nxt=='to':
            after=toks[i+2] if i+2<len(toks) else ''
            if any(kind=='b' for (_,kind,_) in FORM.get(after,[])) or after in ('be',): continue
        if t=='used' and nxt=='to': continue
        if t=='like' and ('would' in toks[max(0,i-3):i] or "i'd" in toks[max(0,i-3):i]):
            if nxt=='to': continue
            return 'would like','would like'
        if t not in FORM: continue
        if prev in DET: continue
        cands=FORM[t]
        kinds={kind for (_,kind,_) in cands}
        if kinds<= {'b'} or ('b' in kinds and not kinds & {'p','pp'}):
            if prev and prev not in MODAL and prev not in BE and not prev.endswith("n't") and not aux:
                if not (kinds & {'s'} and t.endswith('s')): continue
        if 'ing' in kinds and kinds=={'ing'} and prev not in BE and (i<2 or toks[i-2] not in BE) and prev not in ('been','keep','stop','start','like','love','by'):
            continue
        best=None
        for (k,kind,part) in cands:
            if part and toks[i+1:i+1+len(part)]==part: best=k;break
            if part and len(part)==1 and len(toks)>i+2 and toks[i+1] in PRON and toks[i+2]==part[0]: best=k;break
        if not best:
            best=next((k for (k,kind,part) in cands if not part),cands[0][0])
        return best,t
    if any(t in BE for t in toks):
        w=next(t for t in toks if t in BE); return 'be',w
    return '',''
def det(en,pid,extra=None):
    if extra and en in extra: return extra[en]
    if en in OVR2: return OVR2[en]
    if pid in PV_IDS and en in PVO: return PVO[en]
    if pid in PV_IDS: return detect_head(en,pid)
    return detect(en)
def read_levels(fn):
    out=[];cur=None
    for line in open(fn,encoding='utf-8'):
        line=line.rstrip('\n')
        if not line.strip(): continue
        if line.startswith('## '): cur['lv'].append([]); continue
        if line.startswith('# '):
            id,en,es,ic,c,ev,scene=line[2:].split('|'); cur={'id':id,'en':en,'es':es,'ic':ic,'c':c,'lv':[]}
            out.append(cur); continue
        p=line.split('|'); assert len(p)==4,line
        cur['lv'][-1].append(p+list(det(p[2],cur['id'])))
    return out
def read_flat(fn,extra=None):
    out={};cur=None
    for line in open(fn,encoding='utf-8'):
        line=line.rstrip('\n')
        if not line.strip(): continue
        if line.startswith('# '): cur=line[2:].strip(); out[cur]=[]; continue
        p=line.split('|'); assert len(p)==4,line
        out[cur].append(p+list(det(p[2],cur,extra)))
    return out
places=read_levels('phrases.txt')
L4=read_flat('level4.txt',OVR); L5=read_flat('level5.txt')
for P in places:
    P['lv'].append(L4[P['id']]); P['lv'].append(L5[P['id']])
places+=read_levels('pv.txt')
# preposiciones: archivo propio con explicación y ejemplos por frase
PREP_KEYS=['IN','ON','AT','UNDER','BEHIND','BETWEEN','NEAR','FROM','INTO','OUT','THROUGH','ACROSS','ALONG','PAST','UP','DOWN','TOWARD','AROUND','WITH','WITHOUT','FOR','UNTIL','BY','OF','TO','ABOUT','SINCE','AFTER','BEFORE','DESPITE']
GEX={};PGROUPS={};PR=None;last=None
for line in open('prepositions.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith(('# Formato','# =','# +')): continue
    if line.startswith('# ') and '|' in line:
        id,en,es,ic,c,ev,scene=line[2:].split('|'); PR={'id':id,'en':en,'es':es,'ic':ic,'c':c,'lv':[]}; places.append(PR); continue
    if line.startswith('# '): continue
    if line.startswith('## '): PR['lv'].append([]); continue
    if line.startswith('= '):
        es,use,form,tip=line[2:].split('|')
        GEX[last[3]].update(es=es,use=use,form=form.split(';'),tip=tip); continue
    if line.startswith('+ '):
        en,es=line[2:].split('|'); GEX[last[3]]['ex'].append([en,es]); continue
    p=line.split('|'); assert len(p)==4,line
    assert p[3] not in GEX,('etiqueta repetida',p[3])
    toks=re.findall(r'[A-Z]+',p[3])
    k=next(t for t in toks if t in PREP_KEYS)
    GEX[p[3]]={'ex':[],'k':k,'ph':[p[2],p[1]]}; PGROUPS.setdefault(k,[]).append(p[3])
    last=p; PR['lv'][-1].append(p+list(det(p[2],PR['id'])))
for t,g in GEX.items(): assert len(g['ex'])==4 and 'es' in g,(t,len(g['ex']))
allex=[e[0] for g in GEX.values() for e in [g['ph']]+g['ex']]
dup={e for e in allex if allex.count(e)>1}
assert not dup,('ejemplos repetidos',dup)
print('preposition uses:',len(GEX),'groups:',{k:len(v) for k,v in PGROUPS.items()})

# preposiciones del español: archivo propio, solo para el modo español
ESPREP={};ESPGROUPS={};PR=None;last=None
for line in open('preposiciones.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip(): continue
    if line.startswith('# ') and line.count('|')==6:
        id,en,es,ic,c,ev,scene=line[2:].split('|'); PR={'id':id,'en':en,'es':es,'ic':ic,'c':c,'lv':[]}; places.append(PR); continue
    if line.startswith('#') and not line.startswith('## '): continue
    if line.startswith('## '): PR['lv'].append([]); continue
    if line.startswith('= '):
        ti,use,form,tip,k,foc=line[2:].split('|')
        ESPREP[last[3]].update(es=ti,use=use,form=form.split(';'),tip=tip,k=k,focus=foc.split(';'))
        ESPGROUPS.setdefault(k,[]).append(last[3]); continue
    if line.startswith('+ '):
        es_,en_=line[2:].split('|'); ESPREP[last[3]]['ex'].append([es_,en_]); continue
    p=line.split('|'); assert len(p)==4,line
    assert p[3] not in ESPREP,('etiqueta repetida',p[3])
    ESPREP[p[3]]={'ex':[],'ph':[p[1],p[2]]}
    last=p; PR['lv'][-1].append(p+list(det(p[2],PR['id'])))
for t_,g in ESPREP.items(): assert len(g['ex'])==4 and 'es' in g,(t_,len(g['ex']))
allx=[e[0] for g in ESPREP.values() for e in [g['ph']]+g['ex']]
dupx={e for e in allx if allx.count(e)>1}
assert not dupx,('ejemplos repetidos',dupx)
print('spanish preposition uses:',len(ESPREP),'groups:',{k:len(v) for k,v in ESPGROUPS.items()})
for P in places:
    if P['id'] in PV_IDS: P['g']='pv'
    assert len(P['lv'])==5 and all(len(L)==15 for L in P['lv']),(P['id'],[len(L) for L in P['lv']])
# adjective variant sets
ADJ={};MAP={};cur=None
for line in open('adj.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip(): continue
    if line.startswith('@ '):
        sid,tpl=line[2:].split('|'); cur=sid; ADJ[sid]={'t':tpl,'i':[]}; continue
    if line.startswith('= '):
        en,sid=line[2:].split('|'); MAP[en]=sid; continue
    a,es=line.split('|'); ADJ[cur]['i'].append([a,es])
allp=[f for P in places for L in P['lv'] for f in L]
found=set()
for f in allp:
    sid=MAP.get(f[2],'')
    if sid: found.add(f[2]); assert sid in ADJ,sid
    f.append(sid)
missing=set(MAP)-found
for sid,s in ADJ.items(): assert len(s['i'])>=11,(sid,len(s['i']))
print('adjective sets:',len(ADJ),'phrases with variants:',len(found),'missing map:',missing)
print('places:',len(places),'phrases:',len(allp),'no verb:',sum(1 for f in allp if not f[4]))
if '-v' in sys.argv:
    for P in places:
        if P.get('g')=='pv':
            for L in P['lv']:
                for f in L: print(f"{P['id']:6} {f[4]:18}| {f[2]}")
used={f[4] for f in allp}
missing_v=used-set(V)-{'','be','would like'}
print('verbs missing from dictionary:',missing_v)
VV={k:{kk:vv for kk,vv in v.items() if vv not in ('',False) and kk!='pv'} for k,v in V.items() if k in used}

# diccionario de verbos españoles: infinitivo -> significado en inglés
ESV={}
for line in open('verbs.txt',encoding='utf-8'):
    if not line.strip(): continue
    k,p,pp,es,c,fl,subj=line.rstrip('\n').split('|')
    for part in es.split('/'):
        w=re.sub(r'\(.*?\)','',part).strip()
        if re.fullmatch(r'[a-záéíóúñ]+(ar|er|ir|ír)(se)?',w):
            g=ESV.setdefault(w,[])
            if k not in g: g.append(k)
for line in open('verbos.txt',encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    inf,en=line.split('|'); ESV[inf]=[en]
ESV={k:', '.join(v[:3]) for k,v in ESV.items()}
print('spanish verbs:',len(ESV))
t=open('template.html',encoding='utf-8').read()
t=(t.replace('/*DATA*/',json.dumps(places,ensure_ascii=False,separators=(',',':')))
    .replace('/*VERBS*/',json.dumps(VV,ensure_ascii=False,separators=(',',':')))
    .replace('/*FORMS*/',json.dumps(sorted({f.split(' ')[0] for v in V.values() for f in (v['b'],v['s'],v['p'],v['pp'],v['ing'])}|{'be','been','being','was','were'})))
    .replace('/*PHRASALS*/',json.dumps(sorted(k for k in V if ' ' in k)))
    .replace('/*GEX*/',json.dumps(GEX,ensure_ascii=False,separators=(',',':')))
    .replace('/*PGROUPS*/',json.dumps(PGROUPS,ensure_ascii=False,separators=(',',':')))
    .replace('/*ESV*/',json.dumps(ESV,ensure_ascii=False,separators=(',',':')))
    .replace('/*ESENGINE*/',open('es-engine.js',encoding='utf-8').read())
    .replace('/*ESPREP*/',json.dumps(ESPREP,ensure_ascii=False,separators=(',',':')))
    .replace('/*ESPGROUPS*/',json.dumps(ESPGROUPS,ensure_ascii=False,separators=(',',':')))
    .replace('/*ADJ*/',json.dumps(ADJ,ensure_ascii=False,separators=(',',':'))))
open('index.html','w',encoding='utf-8').write(t)
print('bytes:',len(t.encode()))
