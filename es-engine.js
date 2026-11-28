/* ---------- Motor de español: conjugación (español de Latinoamérica, sin vosotros) y detección del verbo ---------- */
const ES_PERS = ["yo", "tú", "él / ella / usted", "nosotros", "ellos / ustedes"];
const ES_REFL = ["me", "te", "se", "nos", "se"];
const ES_TENSES = [
  { id:"pres",  es:"Presente",                  en:"present: routines, facts, now" },
  { id:"pret",  es:"Pretérito",                 en:"simple past: finished actions" },
  { id:"imp",   es:"Imperfecto",                en:"past: habits, descriptions, background" },
  { id:"fut",   es:"Futuro",                    en:"will" },
  { id:"cond",  es:"Condicional",               en:"would" },
  { id:"subj",  es:"Presente de subjuntivo",    en:"after que, ojalá, para que, cuando (future)…" },
  { id:"isubj", es:"Imperfecto de subjuntivo",  en:"si yo fuera…, quisiera, como si…" }
];
const ES_T_NAME = { pres:"presente", pret:"pretérito", imp:"imperfecto", fut:"futuro", cond:"condicional", subj:"presente de subjuntivo", isubj:"imperfecto de subjuntivo",
  ger:"gerundio", part:"participio", inf:"infinitivo", tu:"imperativo (tú)", ud:"imperativo (usted)", uds:"imperativo (ustedes)" };
const unacc = s => s.replace(/[áéíóúü]/g, c => ({ "á":"a","é":"e","í":"i","ó":"o","ú":"u","ü":"u" }[c]));
const ES_ACC = { a:"á", e:"é", i:"í", o:"ó", u:"ú" };
const words = s => s.split(" ");
const SC_IE = new Set(words("pensar empezar comenzar cerrar despertar sentar entender perder preferir sentir mentir divertir convertir recomendar nevar calentar encender defender atravesar confesar negar regar fregar sugerir hervir advertir referir invertir gobernar merendar apretar despertar tener venir querer extender ascender acertar"));
const SC_UE = new Set(words("poder contar costar encontrar mostrar probar recordar volver devolver resolver envolver mover llover doler dormir morir almorzar soñar volar sonar colgar rogar acostar demostrar aprobar reprobar comprobar soler jugar soltar"));
const SC_I  = new Set(words("pedir servir repetir seguir conseguir perseguir vestir medir elegir corregir despedir impedir competir rendir desteñir teñir"));
const ACC_IU = new Set(words("enviar confiar guiar esquiar criar vaciar variar continuar actuar graduar enfriar fotografiar ampliar desafiar situar evaluar"));
const NO_ZC = new Set(words("hacer decir cocer mecer satisfacer deshacer rehacer"));
/* Irregulares: solo lo que no sale de las reglas. Las familias (mantener, suponer, devolver, conducir…) heredan con prefijo. */
const ES_IRR = {
  ser:   { pres:"soy eres es somos son", pret:"fui fuiste fue fuimos fueron", imp:"era eras era éramos eran", subj:"sea seas sea seamos sean", tu:"sé" },
  estar: { pres:"estoy estás está estamos están", pret:"estuve estuviste estuvo estuvimos estuvieron", subj:"esté estés esté estemos estén", tu:"está" },
  ir:    { pres:"voy vas va vamos van", pret:"fui fuiste fue fuimos fueron", imp:"iba ibas iba íbamos iban", subj:"vaya vayas vaya vayamos vayan", tu:"ve", ger:"yendo" },
  haber: { pres:"he has ha hemos han", pret:"hube hubiste hubo hubimos hubieron", subj:"haya hayas haya hayamos hayan", fut:"habr", tu:"he" },
  tener: { yo:"tengo", pret:"tuve tuviste tuvo tuvimos tuvieron", fut:"tendr", tu:"ten" },
  venir: { yo:"vengo", pret:"vine viniste vino vinimos vinieron", fut:"vendr", tu:"ven" },
  poner: { yo:"pongo", pret:"puse pusiste puso pusimos pusieron", fut:"pondr", tu:"pon" },
  hacer: { yo:"hago", pret:"hice hiciste hizo hicimos hicieron", fut:"har", tu:"haz" },
  decir: { yo:"digo", pres:"digo dices dice decimos dicen", pret:"dije dijiste dijo dijimos dijeron", fut:"dir", tu:"di", ger:"diciendo" },
  traer: { yo:"traigo", pret:"traje trajiste trajo trajimos trajeron" },
  caer:  { yo:"caigo" },
  salir: { yo:"salgo", fut:"saldr", tu:"sal" },
  valer: { yo:"valgo", fut:"valdr" },
  "oír": { yo:"oigo", pres:"oigo oyes oye oímos oyen", tu:"oye" },
  poder: { pret:"pude pudiste pudo pudimos pudieron", fut:"podr", ger:"pudiendo" },
  querer:{ pret:"quise quisiste quiso quisimos quisieron", fut:"querr" },
  saber: { pres:"sé sabes sabe sabemos saben", pret:"supe supiste supo supimos supieron", subj:"sepa sepas sepa sepamos sepan", fut:"sabr" },
  caber: { pres:"quepo cabes cabe cabemos caben", pret:"cupe cupiste cupo cupimos cupieron", subj:"quepa quepas quepa quepamos quepan", fut:"cabr" },
  dar:   { pres:"doy das da damos dan", pret:"di diste dio dimos dieron", subj:"dé des dé demos den" },
  ver:   { pres:"veo ves ve vemos ven", pret:"vi viste vio vimos vieron", imp:"veía veías veía veíamos veían", subj:"vea veas vea veamos vean" },
  andar: { pret:"anduve anduviste anduvo anduvimos anduvieron" },
  ducir: { pret:"duje dujiste dujo dujimos dujeron" },
  "reír":{ pres:"río ríes ríe reímos ríen", pret:"reí reíste rio reímos rieron", subj:"ría rías ría riamos rían", tu:"ríe", ger:"riendo" },
  oler:  { pres:"huelo hueles huele olemos huelen", subj:"huela huelas huela olamos huelan", tu:"huele" }
};
const ES_FAM = ["tener","poner","venir","hacer","traer","decir","volver","seguir","ducir","reír","cubrir"];
const ES_PART = { hacer:"hecho", decir:"dicho", poner:"puesto", ver:"visto", romper:"roto", volver:"vuelto", resolver:"resuelto", morir:"muerto", abrir:"abierto", cubrir:"cubierto", "freír":"frito", imprimir:"impreso", satisfacer:"satisfecho" };
const ENDS = {
  ar: { pres:["o","as","a","amos","an"], pret:["é","aste","ó","amos","aron"], imp:["aba","abas","aba","ábamos","aban"], subj:["e","es","e","emos","en"], ger:"ando", part:"ado" },
  er: { pres:["o","es","e","emos","en"], pret:["í","iste","ió","imos","ieron"], imp:["ía","ías","ía","íamos","ían"], subj:["a","as","a","amos","an"], ger:"iendo", part:"ido" },
  ir: { pres:["o","es","e","imos","en"], pret:["í","iste","ió","imos","ieron"], imp:["ía","ías","ía","íamos","ían"], subj:["a","as","a","amos","an"], ger:"iendo", part:"ido" }
};
const lastRep = (s, a, b) => { const i = s.lastIndexOf(a); return i < 0 ? s : s.slice(0, i) + b + s.slice(i + a.length); };
function accLast(s){ for(let i = s.length - 1; i >= 0; i--) if(ES_ACC[s[i]]) return s.slice(0, i) + ES_ACC[s[i]] + s.slice(i + 1); return s; }
/* Une raíz + terminación con los cambios ortográficos: busqué, pague, empiece, elijo, sigo, conozco, venzo, construyo */
function esJoin(inf, st, end){
  const f = end[0] || "", soft = "eé".includes(f), hard = "aoáó".includes(f);
  if(/car$/.test(inf) && soft) st = st.replace(/c$/, "qu");
  else if(/gar$/.test(inf) && soft) st = st.replace(/g$/, "gu");
  else if(/zar$/.test(inf) && soft) st = st.replace(/z$/, "c");
  else if(/guir$/.test(inf) && hard) st = st.replace(/gu$/, "g");
  else if(/g(er|ir)$/.test(inf) && hard) st = st.replace(/g$/, "j");
  else if(/[aeiou]c(er|ir)$/.test(inf) && hard && !NO_ZC.has(inf)) st = st.replace(/c$/, "zc");
  else if(/[^aeiou]c(er|ir)$/.test(inf) && hard) st = st.replace(/c$/, "z");
  if(/[^gq]uir$/.test(inf) && "aeoáéó".includes(f)) st += "y";
  return st + end;
}
function esStem(st, kind, inf){
  if(kind === "ie") return lastRep(st, "e", "ie");
  if(kind === "ue") return /^jug/.test(inf) ? lastRep(st, "u", "ue") : lastRep(st, "o", "ue");
  if(kind === "i" || kind === "ir") { const e = st.lastIndexOf("e"), o = st.lastIndexOf("o"); return kind === "ir" && o > e ? lastRep(st, "o", "u") : lastRep(st, "e", "i"); }
  return st;
}
const ES_CACHE = {};
function esConj(inf0){
  if(ES_CACHE[inf0]) return ES_CACHE[inf0];
  let inf = inf0, refl = false;
  if(/(ar|er|ir|ír)se$/.test(inf)){ refl = true; inf = inf.slice(0, -2); }
  let pre = "", key = inf;
  if(!ES_IRR[inf]) for(const k of ES_FAM) if(inf.endsWith(k) && inf !== k){ pre = inf.slice(0, -k.length); key = k; break; }
  const irr = ES_IRR[key] || {};
  const t = unacc(inf.slice(-2)), st = inf.slice(0, -2), E = ENDS[t];
  const baseKey = pre ? key : inf;
  const sc = SC_IE.has(baseKey) || SC_IE.has(inf) ? "ie" : SC_UE.has(baseKey) || SC_UE.has(inf) ? "ue" : SC_I.has(baseKey) || SC_I.has(inf) ? "i" : "";
  const irStem = t === "ir" && sc ? esStem(st, "ir", inf) : st;
  const chStem = sc === "i" ? esStem(st, "i", inf) : sc ? esStem(st, sc, inf) : st;
  const accIU = s => ACC_IU.has(inf) ? (/u$/.test(s) ? s.slice(0, -1) + "ú" : s.slice(0, -1) + "í") : s;
  const vstem = /[aeo](er|ir|ír)$/.test(inf), uir = /[^gq]uir$/.test(inf);
  const R = {};
  R.pres = E.pres.map((e, p) => p === 3 ? esJoin(inf, st, e) : esJoin(inf, accIU(chStem), e));
  if(t === "ir" && sc === "i") R.pres[3] = esJoin(inf, st, E.pres[3]);
  let pe = E.pret.slice();
  if(t !== "ar" && vstem) pe = ["í","íste","yó","ímos","yeron"];
  else if(uir) pe = ["í","iste","yó","imos","yeron"];
  R.pret = pe.map((e, p) => esJoin(inf, (p === 2 || p === 4) && t === "ir" && sc ? irStem : st, e));
  if(t === "ar") R.pret[0] = esJoin(inf, st, "é");
  if(/(ñ|ll)$/.test(irStem)) R.pret = R.pret.map((x, p) => (p === 2 || p === 4) ? x.replace(/ñi(ó|eron)$/, "ñ$1").replace(/lli(ó|eron)$/, "ll$1") : x);
  R.imp = E.imp.map(e => st + e);
  R.subj = E.subj.map((e, p) => p === 3 ? esJoin(inf, t === "ir" && sc ? irStem : st, e) : esJoin(inf, accIU(chStem), e));
  const fs = unacc(inf);
  R.fut = ["é","ás","á","emos","án"].map(e => fs + e);
  R.cond = ["ía","ías","ía","íamos","ían"].map(e => fs + e);
  R.ger = t === "ar" ? st + "ando" : (vstem || uir) ? st + "yendo" : esJoin(inf, t === "ir" && sc ? irStem : st, "iendo");
  if(/(ñ|ll)iendo$/.test(R.ger)) R.ger = R.ger.replace(/(ñ|ll)iendo$/, "$1endo");
  R.part = vstem ? st + "ído" : st + E.part;
  if(/scribir$/.test(inf)) R.part = inf.replace(/bir$/, "to");
  /* irregulares (con prefijo de familia) */
  const P = s => pre + s;
  const L = s => words(s).map(P);
  if(irr.yo){ R.pres[0] = P(irr.yo); const ys = R.pres[0].slice(0, -1); R.subj = E.subj.map(e => ys + e); }
  if(irr.pres) R.pres = L(irr.pres);
  if(irr.pret) R.pret = L(irr.pret);
  if(irr.imp) R.imp = L(irr.imp);
  if(irr.subj) R.subj = L(irr.subj);
  if(irr.fut){ R.fut = ["é","ás","á","emos","án"].map(e => P(irr.fut) + e); R.cond = ["ía","ías","ía","íamos","ían"].map(e => P(irr.fut) + e); }
  if(irr.ger) R.ger = P(irr.ger);
  if(ES_PART[key]) R.part = P(ES_PART[key]);
  if(ES_PART[inf]) R.part = ES_PART[inf];
  const s3 = R.pret[4].slice(0, -3);
  R.isubj = [s3 + "ra", s3 + "ras", s3 + "ra", accLast(s3) + "ramos", s3 + "ran"];
  R.tu = irr.tu ? P(irr.tu) : R.pres[2];
  if(pre && ["ten","pon","ven"].includes(irr.tu)) R.tu = pre + accLast(irr.tu);
  if(pre && irr.tu === "di") R.tu = pre + "dice";
  R.ud = R.subj[2]; R.uds = R.subj[4]; R.tuNeg = "no " + R.subj[1];
  R.refl = refl; R.inf = inf0; R.base = inf;
  R.regular = !ES_IRR[key] && !sc && !ACC_IU.has(inf) && !ES_PART[key] && !vstem && !uir && esJoin(inf, st, "o") === st + "o" && esJoin(inf, st, "e") === st + "e";
  R.sc = sc;
  return ES_CACHE[inf0] = R;
}
/* Pone el pronombre pegado al final con la tilde correcta: levántate, siéntese, acuéstense */
function esEnclitic(form, cl){
  const V = "aeiouáéíóú";
  if(/[áéíóú]/.test(form)) return form + cl;
  const nuc = []; let i = 0;
  while(i < form.length){
    if(V.includes(form[i]) && !(form[i] === "u" && /[qg]/.test(form[i-1] || "") && "ei".includes(form[i+1] || ""))){
      let j = i; while(j + 1 < form.length && V.includes(form[j+1]) && ("iu".includes(form[j]) || "iu".includes(form[j+1]))) j++;
      nuc.push([i, j]); i = j + 1;
    } else i++;
  }
  if(nuc.length < 2) return form + cl;
  const k = /[aeiouns]$/.test(form) ? nuc.length - 2 : nuc.length - 1;
  const [a, b] = nuc[k]; let p = a;
  for(let q = a; q <= b; q++) if("aeo".includes(form[q])){ p = q; break; }
  if(a === b || !"aeo".includes(form[p])) p = b;
  return form.slice(0, p) + ES_ACC[form[p]] + form.slice(p + 1) + cl;
}
/* Tabla de una forma con pronombres reflexivos si hace falta */
function esRow(R, id){
  const f = R[id]; if(!f) return [];
  return f.map((x, p) => R.refl ? ES_REFL[p] + " " + x : x);
}
function esImper(R){
  if(!R.refl) return [["tú", R.tu], ["usted", R.ud], ["ustedes", R.uds], ["no (tú)", R.tuNeg]];
  return [["tú", esEnclitic(R.tu, "te")], ["usted", esEnclitic(R.ud, "se")], ["ustedes", esEnclitic(R.uds, "se")], ["no (tú)", "no te " + R.subj[1]]];
}

/* ---------- Detección del verbo en una frase en español ---------- */
let ES_MAP = null, ES_MAP_U = null;
function esBuildMap(){
  ES_MAP = new Map(); ES_MAP_U = new Map();
  const add = (m, k, v) => { if(!m.has(k)) m.set(k, []); m.get(k).push(v); };
  Object.keys(ESV).forEach(inf => {
    if(!/(ar|er|ir|ír)(se)?$/.test(inf)) return;
    if(/se$/.test(inf) && ESV[inf.slice(0, -2)] !== undefined) return;
    const R = esConj(inf.replace(/se$/, "") || inf), base = R.base;
    ["pres","pret","imp","fut","cond","subj","isubj"].forEach(t => R[t].forEach((x, p) => add(ES_MAP, x, { inf:base, t, p })));
    add(ES_MAP, base, { inf:base, t:"inf", p:-1 }); add(ES_MAP, R.ger, { inf:base, t:"ger", p:-1 }); add(ES_MAP, R.part, { inf:base, t:"part", p:-1 });
    add(ES_MAP, R.tu, { inf:base, t:"tu", p:1 }); add(ES_MAP, R.ud, { inf:base, t:"ud", p:2 }); add(ES_MAP, R.uds, { inf:base, t:"uds", p:4 });
    [[base,"inf"],[R.ger,"ger"],[R.tu,"tu"],[R.ud,"ud"],[R.uds,"uds"],[R.pres[3],"nos"],[R.subj[3],"nos"]].forEach(([x, t]) => add(ES_MAP_U, unacc(x), { inf:base, t, p:-1 }));
  });
  add(ES_MAP, "hay", { inf:"haber", t:"pres", p:2, hay:true });
}
const ES_ARTS = new Set(words("el un una unos unas mi mis tu tus su sus este esta estos estas ese esa esos esas aquel aquella nuestro nuestra nuestros nuestras cada otro otra otros otras del al buen buena mucho mucha muchos muchas poco poca algún alguna ningún ninguna primer primera último última nuevo nueva gran mejor peor tanto tanta varios varias"));
const ES_DEM = new Set(words("este esta estos estas ese esa esos esas aquel aquella"));
const ES_PRON = new Set(words("yo tú él ella usted nosotros nosotras ellos ellas ustedes no me te se nos le les lo la los las ya también nunca siempre casi solo"));
const ES_NOUNISH = new Set(words("como para sobre bajo entre nada casa cocina vino río cuento camino cambio baño viaje regreso paseo plan cena trabajo vuelo llamada ayuda espera salida entrada vuelta cuenta parada compra comida bebida pago gasto gusto calle piso peso abrigo regalo pregunta nota cuidado lista marcha queja prueba duda vale adelante baja cola fila multa reserva visita oferta charla carga cierre fin sal rayos ojo medio llama tarde paso cerca doble libre limpio limpia lleno llena vacío vacía seco seca junta pena seguro listo junto claro cierto mismo hecho dicho pase quieto culo vuelo pesca broma resto hielo cocinas juego juegos olvido sueño sueños apoyo caso aviso llegada miedo frío calor gracias favor gana ganas cobro paro envío"));
const ES_STOP = new Set(words("una uno unos unas sin pues tanto mientras aparte adelante fría frías frío fríos"));
const ES_HABER = new Set(words("he has ha hemos han había habías habíamos habían habría habrías habríamos habrían haber habiendo hubiera hubieras hubiéramos hubieran haya hayas hayamos hayan habré habrás habrá habremos habrán hube hubo"));
const ES_ENCL = ["selos","selas","melo","mela","melos","telo","tela","noslo","selo","sela","me","te","se","nos","lo","la","le","los","las","les"];
function esTokens(s){ const out = []; for(const m of s.matchAll(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g)) out.push({ t:m[0], w:m[0].toLowerCase(), a:m.index, b:m.index + m[0].length }); return out; }
function esCands(T, i){
  const x = T[i], w = x.w, prev = T[i-1]?.w || "", next = T[i+1]?.w || "";
  if(ES_STOP.has(w)) return [];
  let c = ES_MAP.get(w) || [];
  if(!c.length && w.length >= 4){
    for(const e of ES_ENCL){ if(w.endsWith(e) && w.length - e.length >= 2){ let bse = unacc(w.slice(0, -e.length)); if(e === "nos" && /mo$/.test(bse)) bse += "s"; const r = ES_MAP_U.get(bse); if(r){ c = r.map(z => Object.assign({}, z, { encl:e })); break; } } }
  }
  if(!c.length) return [];
  if(ES_ARTS.has(prev) && !(ES_DEM.has(prev) && !ES_NOUNISH.has(w))) return [];
  if(ES_NOUNISH.has(w) && !(ES_PRON.has(prev) || (i === 0 && !["como","para","sobre","entre","nada","gracias","claro","cierto","listo","seguro"].includes(w)))) return [];
  if(["la","las","los"].includes(prev) && ES_NOUNISH.has(w)) return [];
  if(w === "como" && !["no","yo","también","nunca","siempre","casi","ya","solo"].includes(prev)) return [];
  c = c.filter(z => z.t !== "part" || ES_HABER.has(prev) || ES_HABER.has(T[i-2]?.w || "") );
  return c;
}
/* Analiza la frase: lista de verbos con su forma y el verbo principal */
const ES_AUX = { haber:"part", estar:"ger", ir:"a+inf", soler:"inf", acabar:"de+inf", volver:"a+inf", seguir:"ger", llevar:"ger" };
const ES_MEMO = new Map();
function esAnalyze(es, tag, en, vb){
  const mk = es + "|" + tag + "|" + vb; if(ES_MEMO.has(mk)) return ES_MEMO.get(mk);
  const r = esAnalyze0(es, tag, en, vb); ES_MEMO.set(mk, r); return r;
}
function esAnalyze0(es, tag, en, vb){
  if(!ES_MAP) esBuildMap();
  const T = esTokens(es), past = /^(Past|Used to)/.test(tag || ""), imper = /^Imperative/.test(tag || "") || /^(Don't|Do not|Never|Please|Let's)\b/.test(en || "") || !!(vb && en && typeof VERBS !== "undefined" && VERBS[vb] && new RegExp("^" + VERBS[vb].b.split(" ")[0] + "\\b", "i").test(en));
  const V = [];
  T.forEach((x, i) => {
    const c = esCands(T, i); if(!c.length) return;
    const rank = z => {
      let r = { pres:1, pret:2, imp:4, fut:5, cond:6, subj:3, isubj:7, inf:8, ger:8, part:8, tu:9, ud:9, uds:9, nos:9 }[z.t] || 9;
      if(past && z.t === "pret") r = 0;
      if(imper && ["tu","ud","uds"].includes(z.t)) r = 0;
      if(imper && z.t === "subj" && (z.p === 2 || z.p === 4)) r = 0.5;
      if(T[i-1]?.w === "que" && z.t === "subj") r = 0.2;
      if(z.t === "part" && (ES_HABER.has(T[i-1]?.w || "") || ES_HABER.has(T[i-2]?.w || ""))) r = -1;
      if(z.inf === "ir" && T[i+1]?.w !== "a" && ["fui","fue","fuimos","fueron","fuiste"].includes(x.w)) r += 3;
      return r;
    };
    c.sort((a, b) => rank(a) - rank(b));
    V.push({ i, w:x.w, c:c[0], all:c });
  });
  // verbo principal: el primer verbo conjugado; si es un auxiliar seguido de su verbo, tomamos ese verbo
  let main = null, span = null;
  const finite = V.filter(v => !["inf","ger","part"].includes(v.c.t));
  const first = finite[0] || V[0];
  if(first){
    main = first; span = [first.i, first.i];
    const need = ES_AUX[first.c.inf];
    if(need){
      const nxt = V.find(v => v.i > first.i && v.i <= first.i + 3 && (
        (need === "part" && v.c.t === "part") || (need === "ger" && v.c.t === "ger") ||
        (need === "a+inf" && v.c.t === "inf" && T[v.i-1]?.w === "a") || (need === "de+inf" && v.c.t === "inf" && T[v.i-1]?.w === "de") || (need === "inf" && v.c.t === "inf")));
      if(nxt){ main = nxt; span = [first.i, nxt.i]; }
    }
    // pronombre reflexivo delante
  }
  let inf = main ? main.c.inf : "";
  if(main && ESV[inf + "se"] !== undefined){
    const pw = T[span[0]-1]?.w, mp = T[main.i-1]?.w;
    if(["me","te","se","nos"].includes(main.c.encl)) inf += "se";
    else if(["me","te","se","nos"].includes(pw)){ inf += "se"; span = [span[0]-1, span[1]]; }
    else if(["me","te","se","nos"].includes(mp)) inf += "se";
  }
  return { T, V, main, span, inf, first };
}
function esMark(es, A){
  if(!A) return esc(es);
  return esRich(es, A, A.span);
}
function esDescribe(v){
  const z = v.c, t = ES_T_NAME[z.t] || z.t;
  const per = z.hay ? "impersonal (there is / there are)" : (z.p >= 0 && !["tu","ud","uds"].includes(z.t)) ? ES_PERS[z.p] : "";
  return { form:v.w, inf:z.inf, tense:t, per };
}

/* ---------- Temas de gramática del español (explicados en inglés para quien aprende) ---------- */
const ES_G = {
  "Presente": { en:"Present tense", use:"Routines, facts, things happening now and even near-future plans.", form:["-ar: hablo, hablas, habla, hablamos, hablan","-er: como, comes, come, comemos, comen","-ir: vivo, vives, vive, vivimos, viven"],
    ex:[["Trabajo en un banco.","I work at a bank."],["¿Hablas inglés?","Do you speak English?"],["Mañana salgo temprano.","I'm leaving early tomorrow."],["Vivimos cerca del parque.","We live near the park."],["El tren sale a las ocho.","The train leaves at eight."]],
    tip:"The ending tells you who does the action, so the subject pronoun (yo, tú…) is usually left out: Hablo = I speak." },
  "Ser y estar": { en:"Two verbs for “to be”", use:"SER for what something is (identity, origin, profession, time, what it's made of). ESTAR for where something is and how it is right now (location, mood, temporary state).", form:["ser: soy, eres, es, somos, son","estar: estoy, estás, está, estamos, están"],
    ex:[["Soy de México.","I'm from Mexico."],["Estoy cansado.","I'm tired."],["La sopa está fría.","The soup is cold."],["Es médica.","She's a doctor."],["¿Dónde está el baño?","Where is the bathroom?"],["Son las tres.","It's three o'clock."]],
    tip:"Location uses estar (El hotel está en el centro), but events use ser (La fiesta es en mi casa)." },
  "Hay": { en:"Hay = there is / there are", use:"To say that something exists or is available. The same word works for singular and plural.", form:["hay + noun","no hay + noun","¿hay…?"],
    ex:[["Hay un problema.","There's a problem."],["Hay muchas personas.","There are a lot of people."],["¿Hay wifi?","Is there wifi?"],["No hay leche.","There's no milk."],["Había mucho tráfico.","There was a lot of traffic."]],
    tip:"Hay never changes for plural: hay un libro, hay dos libros. In the past: había / hubo." },
  "Imperativo": { en:"Commands (imperative)", use:"To give instructions, orders and advice. Use tú with friends and usted to be polite.", form:["tú: habla, come, escribe","usted: hable, coma, escriba","ustedes: hablen, coman, escriban","no + subjunctive: no hables, no comas"],
    ex:[["Gira a la izquierda.","Turn left."],["Siéntese, por favor.","Please sit down."],["No toques eso.","Don't touch that."],["Llámame mañana.","Call me tomorrow."],["Pasen, por favor.","Come in, please."]],
    tip:"Pronouns stick to the end of affirmative commands (dímelo, siéntate) but go before negative ones (no me lo digas)." },
  "Peticiones": { en:"Asking for things politely", use:"Short requests in shops, restaurants and hotels.", form:["noun + por favor","¿Me da…? / ¿Me trae…?","Quisiera… / Me gustaría…"],
    ex:[["Un café, por favor.","A coffee, please."],["¿Me da la cuenta?","Can I have the check?"],["¿Me trae agua, por favor?","Could you bring me some water?"],["Quisiera una mesa para dos.","I'd like a table for two."],["La cuenta, por favor.","The check, please."]],
    tip:"In Latin America “¿Me regala…?” is also a very polite way to ask for something in a shop (Colombia, Ecuador)." },
  "Verbos como gustar": { en:"Verbs like gustar", use:"To talk about likes, pain and interests. The thing you like is the subject; the person goes in an indirect pronoun (me, te, le, nos, les).", form:["me / te / le / nos / les + gusta + singular","… + gustan + plural","… + gusta + infinitive"],
    ex:[["Me gusta el café.","I like coffee."],["Me gustan los perros.","I like dogs."],["¿Te gusta bailar?","Do you like dancing?"],["Me duele la cabeza.","My head hurts."],["Nos encanta esta ciudad.","We love this city."],["No me importa.","I don't mind."]],
    tip:"Same pattern: encantar (love), doler (hurt), importar (matter), interesar (interest), quedar (fit)." },
  "Estar + gerundio": { en:"Present continuous", use:"Actions in progress right now.", form:["estar + -ando (-ar verbs)","estar + -iendo (-er / -ir verbs)"],
    ex:[["Estoy comiendo.","I'm eating."],["¿Qué estás haciendo?","What are you doing?"],["Está lloviendo.","It's raining."],["Estamos esperando el bus.","We're waiting for the bus."],["Estaba durmiendo cuando llamaste.","I was sleeping when you called."]],
    tip:"Spanish uses it less than English. For plans, use the present: Mañana salgo (I'm leaving tomorrow)." },
  "Ir a + infinitivo": { en:"Going to (future plans)", use:"Plans and things about to happen. It's the most common way to talk about the future.", form:["voy / vas / va / vamos / van + a + infinitive"],
    ex:[["Voy a comprar pan.","I'm going to buy bread."],["¿Vas a venir?","Are you going to come?"],["Va a llover.","It's going to rain."],["Vamos a cenar fuera.","We're going to eat out."],["No voy a decir nada.","I'm not going to say anything."]],
    tip:"Don't forget the “a”: voy a comer (not: voy comer)." },
  "Poder + infinitivo": { en:"Can / be able to", use:"Ability, permission and requests.", form:["puedo / puedes / puede / podemos / pueden + infinitive","¿Podría…? = more polite"],
    ex:[["¿Puedo pagar con tarjeta?","Can I pay by card?"],["No puedo dormir.","I can't sleep."],["¿Puedes ayudarme?","Can you help me?"],["¿Podría repetir, por favor?","Could you repeat that, please?"],["Aquí no se puede fumar.","You can't smoke here."]],
    tip:"For skills learned, Spanish often uses saber: Sé nadar = I can swim." },
  "Condicional de cortesía": { en:"Polite “I would like”", use:"To ask or offer politely: me gustaría, quisiera, ¿te gustaría…?", form:["me gustaría + noun / infinitive","quisiera + noun / infinitive","¿le gustaría…?"],
    ex:[["Me gustaría reservar una mesa.","I'd like to book a table."],["Quisiera un café.","I'd like a coffee."],["¿Te gustaría venir?","Would you like to come?"],["Nos gustaría ver el menú.","We'd like to see the menu."],["¿Le importaría esperar?","Would you mind waiting?"]],
    tip:"Quiero (I want) is fine with friends; quisiera / me gustaría sound more polite with strangers." },
  "Tener que / hay que": { en:"Have to / must", use:"Obligation. Tener que is personal; hay que is general (one must).", form:["tener que + infinitive","hay que + infinitive","deber + infinitive (more formal)"],
    ex:[["Tengo que trabajar.","I have to work."],["Tienes que descansar.","You have to rest."],["Hay que pagar en efectivo.","You have to pay in cash."],["Tuvimos que esperar.","We had to wait."],["No tienes que venir.","You don't have to come."]],
    tip:"No tener que = not have to (it's optional). For “must not” use no deber or no poder." },
  "Pretérito": { en:"Simple past (preterite)", use:"Finished actions at a specific time: yesterday, last week, in 2020.", form:["-ar: hablé, hablaste, habló, hablamos, hablaron","-er / -ir: comí, comiste, comió, comimos, comieron"],
    ex:[["Ayer comí pescado.","I ate fish yesterday."],["¿Llegaste bien?","Did you get there OK?"],["Fuimos al cine.","We went to the movies."],["Me llamó anoche.","She called me last night."],["Compré un carro nuevo.","I bought a new car."]],
    tip:"In Latin America the preterite is preferred for recent actions: Hoy comí tarde (I ate late today), where Spain would say he comido." },
  "Imperfecto": { en:"Imperfect past", use:"Past habits (used to), descriptions and background: what was happening, what something was like.", form:["-ar: hablaba, hablabas, hablaba, hablábamos, hablaban","-er / -ir: comía, comías, comía, comíamos, comían","irregular: ser (era), ir (iba), ver (veía)"],
    ex:[["De niño jugaba en la calle.","As a kid I used to play in the street."],["Hacía mucho frío.","It was very cold."],["Vivíamos en el centro.","We lived downtown."],["Eran las diez.","It was ten o'clock."],["Siempre íbamos a la playa.","We always went to the beach."]],
    tip:"Imperfect sets the scene, preterite tells what happened: Leía cuando sonó el teléfono." },
  "Pretérito perfecto": { en:"Present perfect (he + participle)", use:"Experiences and actions connected to now: ¿Has estado…? Nunca he…", form:["he / has / ha / hemos / han + participle","-ar → -ado; -er / -ir → -ido"],
    ex:[["Nunca he estado en Perú.","I've never been to Peru."],["¿Has visto mi celular?","Have you seen my phone?"],["Ya he comido.","I've already eaten."],["Hemos perdido el tren.","We've missed the train."],["¿Alguna vez has probado el mole?","Have you ever tried mole?"]],
    tip:"Common irregular participles: hecho, dicho, visto, puesto, escrito, vuelto, roto, abierto, muerto." },
  "Pluscuamperfecto": { en:"Past perfect (había + participle)", use:"An action that happened before another past action.", form:["había / habías / había / habíamos / habían + participle"],
    ex:[["Cuando llegué, ya se había ido.","When I arrived, he had already left."],["Nunca había visto el mar.","I had never seen the sea."],["Me dijo que había perdido las llaves.","She told me she had lost her keys."],["Ya habíamos cenado.","We had already had dinner."]],
    tip:"It's used a lot in reported speech: dijo que había…" },
  "Futuro": { en:"Future tense", use:"Predictions, promises and the future in general. Also to guess about the present.", form:["infinitive + é, ás, á, emos, án","irregular stems: tendr-, podr-, har-, dir-, saldr-, vendr-, pondr-, sabr-, querr-"],
    ex:[["Mañana lloverá.","It will rain tomorrow."],["Te llamaré luego.","I'll call you later."],["¿Vendrás a la fiesta?","Will you come to the party?"],["Tendremos más tiempo.","We'll have more time."],["¿Qué hora será?","I wonder what time it is."]],
    tip:"In everyday speech ir a + infinitive is more common: Voy a llamarte." },
  "Condicional": { en:"Conditional (would)", use:"What would happen, polite requests and advice.", form:["infinitive + ía, ías, ía, íamos, ían","same irregular stems as the future: tendría, podría, haría"],
    ex:[["Yo no haría eso.","I wouldn't do that."],["¿Podría ayudarme?","Could you help me?"],["Sería genial.","It would be great."],["Me encantaría ir.","I'd love to go."],["Deberías descansar.","You should rest."]],
    tip:"It pairs with the imperfect subjunctive: Si tuviera dinero, viajaría." },
  "Subjuntivo": { en:"Present subjunctive", use:"After expressions of wishes, emotions, doubts and purpose: quiero que, espero que, para que, cuando (future), es importante que…", form:["-ar → e: hable, hables, hable","-er / -ir → a: coma, viva","from the yo form: tengo → tenga, hago → haga"],
    ex:[["Espero que te mejores.","I hope you get better."],["Quiero que vengas.","I want you to come."],["Cuando llegues, llámame.","When you arrive, call me."],["Es mejor que esperes aquí.","It's better if you wait here."],["Te lo digo para que lo sepas.","I'm telling you so you know."]],
    tip:"Rule of thumb: two different subjects joined by que + a wish or emotion → subjunctive: Quiero que tú vengas." },
  "Si + presente": { en:"Real conditions (if + present)", use:"Things that are likely to happen.", form:["si + present, present / future / command"],
    ex:[["Si llueve, me quedo en casa.","If it rains, I stay home."],["Si tienes hambre, come algo.","If you're hungry, eat something."],["Si vienes, te invito a cenar.","If you come, I'll take you to dinner."],["Si llegas tarde, avísame.","If you're late, let me know."]],
    tip:"Never use the future or present subjunctive after si: Si llueve (not: si lloverá / si llueva)." },
  "Si + imperfecto de subjuntivo": { en:"Unreal conditions (if I were…)", use:"Imaginary or unlikely situations in the present or future.", form:["si + imperfect subjunctive, conditional","tuviera, fuera, pudiera, supiera…"],
    ex:[["Si tuviera tiempo, viajaría más.","If I had time, I'd travel more."],["Si fuera tú, no lo haría.","If I were you, I wouldn't do it."],["Si pudiera, te ayudaría.","If I could, I'd help you."],["¿Qué harías si ganaras la lotería?","What would you do if you won the lottery?"]],
    tip:"The imperfect subjunctive comes from the preterite ellos form: tuvieron → tuviera, fueron → fuera." },
  "Si + pluscuamperfecto de subjuntivo": { en:"Past unreal conditions (if I had…)", use:"Regrets and situations that didn't happen in the past.", form:["si + hubiera + participle, habría + participle"],
    ex:[["Si hubiera estudiado, habría aprobado.","If I had studied, I would have passed."],["Si me hubieras llamado, habría venido.","If you had called me, I would have come."],["Si lo hubiera sabido, no habría ido.","If I had known, I wouldn't have gone."]],
    tip:"In speech you'll often hear hubiera in both parts: Si lo hubiera sabido, no hubiera ido." },
  "Ojalá": { en:"Ojalá (I hope / I wish)", use:"Wishes. Ojalá + present subjunctive = I hope; + imperfect subjunctive = I wish (unlikely); + hubiera = I wish (past).", form:["ojalá + present subjunctive","ojalá + imperfect subjunctive","ojalá + hubiera + participle"],
    ex:[["Ojalá no llueva.","I hope it doesn't rain."],["Ojalá pudiera ir.","I wish I could go."],["Ojalá estuvieras aquí.","I wish you were here."],["Ojalá lo hubiera sabido.","I wish I had known."]],
    tip:"Ojalá comes from Arabic and means “God willing”. It never changes." },
  "Deber / debería": { en:"Should / must", use:"Advice (debería) and obligation (debe). Deber de + infinitive = probably.", form:["deber + infinitive","debería + infinitive (advice)","deber de + infinitive (probability)"],
    ex:[["Deberías descansar.","You should rest."],["Debes llevar tu pasaporte.","You must carry your passport."],["No deberías comer tanto.","You shouldn't eat so much."],["Debe de estar en casa.","He must be at home."]],
    tip:"Debería is softer than debes, like should vs must." },
  "Modales en pasado": { en:"Should have / could have / must have", use:"Regrets, criticism and guesses about the past.", form:["debería haber + participle = should have","podría haber + participle = could have","debe de haber + participle = must have"],
    ex:[["Debería haberte llamado.","I should have called you."],["Podrías haberme avisado.","You could have told me."],["Debe de haber salido.","He must have gone out."],["No deberías haber dicho eso.","You shouldn't have said that."]],
    tip:"You can also say: Tendría que haberte llamado = I should have called you." },
  "Puede que": { en:"Puede que + subjunctive (maybe / might)", use:"Possibility. Puede que always takes the subjunctive.", form:["puede que + present subjunctive","puede que + haya + participle (might have)"],
    ex:[["Puede que llueva.","It might rain."],["Puede que tengas razón.","You may be right."],["Puede que lo haya perdido.","I might have lost it."],["Quizás venga mañana.","Maybe she'll come tomorrow."]],
    tip:"Quizás and tal vez also take the subjunctive when you're not sure." },
  "Estilo indirecto": { en:"Reported speech", use:"To report what someone said or asked. Tenses usually move one step into the past.", form:["dijo que + imperfect / past perfect","me preguntó si…","me pidió que + subjunctive"],
    ex:[["Dijo que estaba cansado.","He said he was tired."],["Me preguntó si quería café.","She asked me if I wanted coffee."],["Me dijo que lo llamara.","He told me to call him."],["Dijeron que habían llegado.","They said they had arrived."]],
    tip:"Decir que + subjunctive = tell someone to do something: Me dijo que esperara." },
  "Oraciones de relativo": { en:"Relative clauses", use:"To add information about a noun: que (that/who), quien (who), donde (where), cuyo (whose), lo que (what).", form:["noun + que + clause","preposition + el / la que / quien","cuyo / cuya + noun"],
    ex:[["El libro que compré es bueno.","The book I bought is good."],["La chica con la que hablé es mi prima.","The girl I talked to is my cousin."],["Es el pueblo donde nací.","It's the town where I was born."],["No entiendo lo que dices.","I don't understand what you're saying."],["Es el vecino cuyo perro ladra.","He's the neighbor whose dog barks."]],
    tip:"In Spanish the preposition goes before the relative: la persona con la que hablé (the person I spoke with)." },
  "Conectores": { en:"Linking words", use:"To join ideas: contrast, cause, consequence.", form:["aunque (although)","a pesar de (despite)","porque (because)","por eso (that's why)","sin embargo (however)"],
    ex:[["Aunque llueve, salgo.","Although it's raining, I'm going out."],["A pesar del frío, nadamos.","Despite the cold, we swam."],["Estoy cansado, por eso me voy.","I'm tired, that's why I'm leaving."],["Es caro; sin embargo, vale la pena.","It's expensive; however, it's worth it."]],
    tip:"Aunque + subjunctive = even if: Aunque llueva, iré (even if it rains, I'll go)." },
  "No solo… sino también": { en:"Not only… but also", use:"To add a second, stronger idea.", form:["no solo + A + sino también + B","no solo + verb + sino que también + verb"],
    ex:[["No solo es guapo, sino también inteligente.","He's not only handsome but also smart."],["No solo canta, sino que también baila.","She not only sings, but also dances."],["No solo llegó tarde, sino que no se disculpó.","Not only was he late, but he didn't apologize."]],
    tip:"Use sino que (with que) when the second part has a conjugated verb." },
  "Voz pasiva y se impersonal": { en:"Passive and impersonal se", use:"When the action matters more than who does it. Spanish prefers se + verb over ser + participle.", form:["se + verb (se vende, se habla)","ser + participle (fue construido)","se dice que… = people say that…"],
    ex:[["Se habla español.","Spanish is spoken."],["Se vende casa.","House for sale."],["¿Cómo se dice “gracias” en inglés?","How do you say “gracias” in English?"],["La iglesia fue construida en 1700.","The church was built in 1700."],["Se dice que es muy rico.","They say he's very rich."]],
    tip:"In daily speech, the third person plural also works: Me robaron el celular = My phone was stolen." },
  "Futuro perfecto": { en:"Future perfect (will have…)", use:"Something that will be finished before a moment in the future, or a guess about the past.", form:["habré / habrás / habrá / habremos / habrán + participle"],
    ex:[["Para el lunes habré terminado.","By Monday I'll have finished."],["A las diez ya habrán llegado.","By ten they'll have arrived."],["¿Dónde habré dejado las llaves?","Where could I have left my keys?"]],
    tip:"Para + time = by: para el viernes (by Friday)." },
  "Futuro con estar": { en:"Future continuous", use:"What will be in progress at a moment in the future.", form:["estaré / estarás / estará… + gerund"],
    ex:[["Mañana a esta hora estaré volando.","This time tomorrow I'll be flying."],["Estaremos esperándote.","We'll be waiting for you."],["No me llames, estaré trabajando.","Don't call me, I'll be working."]],
    tip:"A esta hora = at this time." },
  "Llevar + tiempo + gerundio": { en:"How long you've been doing something", use:"Duration of an action that continues now. English uses the present perfect continuous; Spanish uses llevar or hace… que.", form:["llevar + time + gerund","hace + time + que + present","present + desde hace + time"],
    ex:[["Llevo dos horas esperando.","I've been waiting for two hours."],["Hace un año que vivo aquí.","I've lived here for a year."],["Estudio inglés desde hace tres meses.","I've been studying English for three months."],["Llevábamos años sin vernos.","We hadn't seen each other for years."]],
    tip:"Note the present tense: Vivo aquí desde 2020 = I've lived here since 2020." },
  "Soler + infinitivo": { en:"Usually (soler)", use:"Habits. Soler + infinitive = to usually do something.", form:["suelo / sueles / suele / solemos / suelen + infinitive","solía + infinitive = used to"],
    ex:[["Suelo levantarme a las siete.","I usually get up at seven."],["¿Sueles cocinar?","Do you usually cook?"],["Solíamos ir a la playa.","We used to go to the beach."],["Aquí suele hacer calor.","It's usually hot here."]],
    tip:"Soler is only used in the present and the imperfect." },
  "Acabar de + infinitivo": { en:"To have just done something", use:"An action that happened a moment ago.", form:["acabar de + infinitive"],
    ex:[["Acabo de llegar.","I've just arrived."],["Acaba de salir.","She's just left."],["Acabamos de comer.","We've just eaten."],["Acababa de dormirme cuando sonó el teléfono.","I had just fallen asleep when the phone rang."]],
    tip:"The English “just” goes inside the verb in Spanish: acabo de = I have just." },
  "Verbos reflexivos": { en:"Reflexive verbs", use:"Actions you do to yourself (levantarse, ducharse) and many changes of state (enojarse, casarse, perderse).", form:["me / te / se / nos / se + verb","pronoun at the end of infinitives, gerunds and commands: levantarme, levántate"],
    ex:[["Me levanto a las seis.","I get up at six."],["¿Cómo te llamas?","What's your name?"],["Nos perdimos.","We got lost."],["Se enojó mucho.","He got very angry."],["Siéntate aquí.","Sit here."]],
    tip:"Many English “get + adjective” are reflexive in Spanish: get angry = enojarse, get married = casarse, get lost = perderse." },
  "Acostumbrarse a": { en:"Get used to", use:"The process of getting used to something new.", form:["acostumbrarse a + noun / infinitive","estar acostumbrado a = be used to"],
    ex:[["Me estoy acostumbrando al frío.","I'm getting used to the cold."],["Te acostumbrarás.","You'll get used to it."],["No estoy acostumbrado a madrugar.","I'm not used to getting up early."]],
    tip:"Always with a: acostumbrarse a algo." },
  "Es hora de que": { en:"It's (high) time…", use:"To say something should happen now. It takes the subjunctive.", form:["ya es hora de que + subjunctive","ya es hora de + infinitive"],
    ex:[["Ya es hora de que te vayas.","It's time you left."],["Es hora de comer.","It's time to eat."],["Ya era hora de que llegaras.","It was about time you arrived."]],
    tip:"With no new subject, use the infinitive: Es hora de irnos." },
  "Causativo": { en:"Getting something done", use:"When someone else does something for you. Spanish often uses a simple verb or hacer / mandar a.", form:["third person plural: me cortaron el pelo","llevar algo a + noun: llevar el carro a revisar","mandar a + infinitive (Latin America)"],
    ex:[["Me corté el pelo.","I got my hair cut."],["Llevé el carro a arreglar.","I had my car fixed."],["Mandé a hacer un traje.","I had a suit made."],["Me arreglaron el celular.","They fixed my phone."]],
    tip:"Spanish speakers often say Me corté el pelo even when the barber did it." },
  "Preferir": { en:"Prefer / would rather", use:"Preferences.", form:["preferir + noun / infinitive","preferir que + subjunctive (someone else)"],
    ex:[["Prefiero el té.","I prefer tea."],["Prefiero quedarme en casa.","I'd rather stay home."],["Prefiero que vengas mañana.","I'd rather you came tomorrow."],["¿Prefieres playa o montaña?","Do you prefer the beach or the mountains?"]],
    tip:"Preferir changes e → ie: prefiero, prefieres, prefiere, preferimos, prefieren." },
  "Comparativos": { en:"Comparatives and superlatives", use:"To compare things.", form:["más / menos + adjective + que","tan + adjective + como","el / la más + adjective"],
    ex:[["Es más caro que el otro.","It's more expensive than the other one."],["Soy tan alto como tú.","I'm as tall as you."],["Es el mejor restaurante de la ciudad.","It's the best restaurant in the city."],["Hoy hace menos frío.","It's less cold today."]],
    tip:"Irregular: mejor (better), peor (worse), mayor (older), menor (younger)." },
  "Preguntas indirectas": { en:"Indirect questions", use:"A polite way to ask: ¿Sabe…?, ¿Me podría decir…?, Me pregunto si…", form:["¿Sabe dónde…?","¿Me podría decir si…?","Me preguntaba si…"],
    ex:[["¿Sabe dónde está la estación?","Do you know where the station is?"],["¿Me podría decir qué hora es?","Could you tell me what time it is?"],["Me preguntaba si podías ayudarme.","I was wondering if you could help me."],["No sé cuándo llega.","I don't know when it arrives."]],
    tip:"Question words keep their accent inside indirect questions: no sé dónde (not: donde)." },
  "Frecuencia": { en:"Frequency words", use:"How often something happens.", form:["siempre, casi siempre, a menudo, a veces, casi nunca, nunca","todos los días, una vez a la semana, dos veces al mes","soler + infinitive"],
    ex:[["Siempre desayuno café.","I always have coffee for breakfast."],["A veces cocino.","I sometimes cook."],["Nunca llego tarde.","I'm never late."],["Voy al gimnasio tres veces por semana.","I go to the gym three times a week."],["Casi nunca veo la tele.","I hardly ever watch TV."]],
    tip:"Nunca can go after the verb with no: No llego nunca tarde = Nunca llego tarde." },
  "Expresiones": { en:"Common expressions", use:"Fixed phrases used every day. Learn them as a whole.", form:["fixed phrase"],
    ex:[["¡Qué bien!","How nice!"],["No pasa nada.","No problem."],["¡Buen provecho!","Enjoy your meal!"],["¡Claro que sí!","Of course!"],["Con permiso.","Excuse me."]],
    tip:"Many expressions can't be translated word for word." },
  "Modismos": { en:"Idioms", use:"Phrases whose meaning isn't the sum of their words.", form:["fixed phrase"],
    ex:[["Cuesta un ojo de la cara.","It costs an arm and a leg."],["Estar en las nubes.","To have your head in the clouds."],["Tomar el pelo.","To pull someone's leg."],["Ponerse las pilas.","To get your act together."],["Llueve a cántaros.","It's raining cats and dogs."]],
    tip:"Idioms change from country to country. These are understood all over Latin America." },
  "Lenguaje coloquial": { en:"Informal and slang", use:"Words and phrases for friends and relaxed situations.", form:["informal phrase"],
    ex:[["¿Qué onda?","What's up? (Mexico)"],["¡Qué padre!","How cool! (Mexico)"],["¡Qué chévere!","How cool! (Colombia, Venezuela)"],["Estoy sin plata.","I'm broke."],["¡No manches!","No way! (Mexico)"]],
    tip:"Slang varies a lot between countries: ask locals what they say!" },
  "Saludos y cortesía": { en:"Greetings and politeness", use:"Fixed phrases to greet, thank and say goodbye.", form:["fixed phrase"],
    ex:[["¡Buenos días!","Good morning!"],["Mucho gusto.","Nice to meet you."],["¿Cómo está usted?","How are you? (formal)"],["Con permiso.","Excuse me (to pass)."],["¡Que te vaya bien!","Take care! / Have a good one!"]],
    tip:"Use usted with older people and strangers; in some countries (Colombia, Costa Rica) it's also common with friends." }
};
/* Elige el tema de gramática española de una frase */
const ES_TAGMAP = { "Reported speech":"Estilo indirecto", "Relative clause":"Oraciones de relativo", "Linker":"Conectores", "Not only":"No solo… sino también", "Causative":"Causativo",
  "Passive":"Voz pasiva y se impersonal", "Impersonal passive":"Voz pasiva y se impersonal", "Get passive":"Voz pasiva y se impersonal", "Future perfect":"Futuro perfecto", "Future continuous":"Futuro con estar", "Get used to":"Acostumbrarse a",
  "Would rather":"Preferir", "Superlative":"Comparativos", "Comparative":"Comparativos", "Indirect question":"Preguntas indirectas",
  "Should have":"Modales en pasado", "Could have":"Modales en pasado", "Must have":"Modales en pasado", "Might have":"Puede que", "It's time":"Es hora de que", "Wish":"Ojalá" };
const ES_GUSTAR = new Set(words("gustar encantar doler importar interesar molestar faltar fascinar"));
function esTopic(f, P){
  const es = f[1], low = es.toLowerCase(), tag = f[3] || "", A = esAnalyze(es, tag, f[2], f[4]);
  const V = A.V, has = (inf, t) => V.some(v => v.c.inf === inf && (!t || v.c.t === t)), hasT = t => V.some(v => v.c.t === t);
  const w = new Set(A.T.map(x => x.w));
  if(w.has("ojalá")) return "Ojalá";
  if(/\bsi\b/.test(low) && hasT("isubj") && V.some(v => v.c.inf === "haber" && v.c.t === "isubj")) return "Si + pluscuamperfecto de subjuntivo";
  if(/\bsi\b/.test(low) && hasT("isubj")) return "Si + imperfecto de subjuntivo";
  if(/\bde haber\b/.test(low) && /^(Should|Could|Must|Might) have/.test(tag)) return ES_TAGMAP[tag];
  if(/\bes hora de\b|\bera hora de\b/.test(low)) return "Es hora de que";
  if(/^puede que\b|\bpuede que\b/.test(low)) return "Puede que";
  if(ES_TAGMAP[tag] && !["Wish","It's time","Might have"].includes(tag)) return ES_TAGMAP[tag];
  if(/\bme pregunt(aba|o) si\b|\bsabes? (si|dónde|cuándo|cuánto|cuánta|qué|cómo|a qué)\b|\bpodría decirme (si|dónde|cuándo|qué|cómo)\b/.test(low)) return "Preguntas indirectas";
  if(/(^|[,;¿¡] ?)si\b/.test(low) && V.length >= 2) return "Si + presente";
  if(/\bhay que\b/.test(low) || V.some((v, k) => v.c.inf === "tener" && A.T[v.i+1]?.w === "que" && V.some(z => z.i === v.i + 2 && z.c.t === "inf"))) return "Tener que / hay que";
  if(V.some(v => v.c.inf === "ir" && A.T[v.i+1]?.w === "a" && V.some(z => z.i === v.i + 2 && z.c.t === "inf"))) return "Ir a + infinitivo";
  if(V.some(v => v.c.inf === "llevar" && v.i < (A.main?.i ?? -1) && A.main.c.t === "ger") || /\bhace (un|una|dos|tres|mucho|años|meses|días|horas|semanas)\b.*\bque\b|\bdesde hace\b/.test(low)) return "Llevar + tiempo + gerundio";
  if(has("estar") && A.main && A.main.c.t === "ger") return V.some(v => v.c.inf === "estar" && v.c.t === "fut") ? "Futuro con estar" : "Estar + gerundio";
  if(has("soler")) return "Soler + infinitivo";
  if(V.some(v => v.c.inf === "acabar" && A.T[v.i+1]?.w === "de")) return "Acabar de + infinitivo";
  if(/\b(me|te|le|nos|les) (gustaría|encantaría|importaría)\b|\bquisiera\b/.test(low)) return "Condicional de cortesía";
  if(A.first && ES_GUSTAR.has(A.first.c.inf) && (A.first.c.p === 2 || A.first.c.p === 4) && ["me","te","le","nos","les"].includes(A.T[A.first.i-1]?.w)) return "Verbos como gustar";
  if(has("haber", "imp") && hasT("part")) return "Pluscuamperfecto";
  if(has("haber", "pres") && hasT("part") && !w.has("hay")) return "Pretérito perfecto";
  if(has("haber", "fut") && hasT("part")) return "Futuro perfecto";
  if(w.has("hay") || has("haber", "imp") && /\bhabía\b/.test(low) && !hasT("part")) return "Hay";
  if(V.some(v => v.c.inf === "deber")) return "Deber / debería";
  if(V.some(v => v.c.inf === "poder" && V.some(z => z.i > v.i && z.i <= v.i + 3 && z.c.t === "inf"))) return "Poder + infinitivo";
  if(V.some(v => v.c.inf === "preferir")) return "Preferir";
  if(V.some((v, k) => v.c.t === "subj" && ["que","cuando","para"].includes(A.T[v.i-1]?.w) || (v.c.t === "subj" && A.T[v.i-2]?.w === "que"))) return "Subjuntivo";
  if(P && P.id === "frequency" && /\b(siempre|nunca|a menudo|a veces|casi|normalmente|veces|cada|todos los|todas las|rara vez|de vez en cuando)\b/.test(low) && !/^(Present perfect|Used to|Past)/.test(tag)) return "Frecuencia";
  if(/^Idiom/.test(tag)) return "Modismos";
  if(/^Slang/.test(tag)) return "Lenguaje coloquial";
  const m = A.main && !(A.main.c.t === "inf" && !A.V.some(v => !["inf","ger","part"].includes(v.c.t))) ? A.main : null;
  if(m){
    const t = m.c.t;
    if(["tu","ud","uds"].includes(t) || (t === "subj" && A.T[0].w === "no" && /^(Don't|Do not|Never)\b/.test(f[2]) && !/\?/.test(es))) return "Imperativo";
    if(t === "subj" && /^(Imperative|Phrasal verb)/.test(tag) && A.T[m.i-1]?.w === "no") return "Imperativo";
    if(t === "subj" && (m.p === 2 || m.p === 4) && /^Imperative/.test(tag)) return "Imperativo";
    if(t === "pret") return "Pretérito";
    if(t === "imp") return "Imperfecto";
    if(t === "fut") return "Futuro";
    if(t === "cond") return "Condicional";
    if(t === "subj" || t === "isubj") return "Subjuntivo";
    if(A.inf.endsWith("se") && /^(me|te|se|nos)$/.test(A.T[A.span[0]]?.w || "")) return "Verbos reflexivos";
    if(m.c.inf === "ser" || m.c.inf === "estar") return "Ser y estar";
    if(m.c.inf === "poder") return "Poder + infinitivo";
    if(/por favor/.test(low) && /^Request/.test(tag)) return "Peticiones";
    return "Presente";
  }
  if(/^(Greeting|Polite)/.test(tag)) return "Saludos y cortesía";
  if(/^Idiom/.test(tag)) return "Modismos";
  if(/^Slang/.test(tag)) return "Lenguaje coloquial";
  if(/por favor/.test(low) || /^Request/.test(tag)) return "Peticiones";
  return "Expresiones";
}

/* ---------- Índice del libro: frases por verbo y por tema, para dar ejemplos distintos en cada frase ---------- */
let ES_IDX = null;
function esIndex(){
  if(ES_IDX) return ES_IDX;
  const byVerb = new Map(), byTopic = new Map(), seen = new Set();
  const add = (m, k, x) => { if(!m.has(k)) m.set(k, []); m.get(k).push(x); };
  PLACES.forEach(P => { if(P.g || ES_HIDE.has(P.id)) return; P.lv.forEach(L => L.forEach(f => {
    if(seen.has(f[1])) return; seen.add(f[1]);
    const A = esAnalyze(f[1], f[3], f[2], f[4]), x = { f, P, A, topic:esTopic(f, P) };
    add(byTopic, x.topic, x);
    new Set(A.V.map(v => v.c.inf)).forEach(inf => add(byVerb, inf, x));
  })); });
  return ES_IDX = { byVerb, byTopic };
}
const esHash = s => { let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function esShuffle(arr, seed){ const a = arr.slice(); let s = seed || 1; for(let i = a.length - 1; i > 0; i--){ s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* Frases del libro con el mismo verbo: variadas en tiempo verbal, distintas para cada frase */
const esOK = (x, P) => (x.P.id !== "swearing") || (P && P.id === "swearing");
function esSameVerb(f, inf, n, P){
  const L = (esIndex().byVerb.get(inf.replace(/se$/, "")) || esIndex().byVerb.get(inf) || []).filter(x => x.f[1] !== f[1] && esOK(x, P));
  const groups = new Map();
  esShuffle(L, esHash(f[1])).forEach(x => { const v = x.A.V.find(v => v.c.inf === inf.replace(/se$/, "")) || x.A.main; const k = v ? v.c.t : ""; if(!groups.has(k)) groups.set(k, []); groups.get(k).push(x); });
  const out = [], G = [...groups.values()];
  for(let r = 0; out.length < n && G.some(g => g.length > r); r++) G.forEach(g => { if(g[r] && out.length < n) out.push(g[r]); });
  return out;
}
function esSameTopic(f, topic, n, skip, P){
  const L = (esIndex().byTopic.get(topic) || []).filter(x => x.f[1] !== f[1] && !skip.has(x.f[1]) && esOK(x, P));
  return esShuffle(L, esHash(f[1] + topic)).slice(0, n);
}
/* Marca en una frase el verbo pedido (no siempre es el principal) */
function esMarkVerb(es, A, inf){
  const base = inf.replace(/se$/, "");
  if(A.main && A.main.c.inf === base) return esMark(es, A);
  const v = A.V.find(v => v.c.inf === base); if(!v) return esMark(es, A);
  return esRich(es, A, [v.i, v.i]);
}
/* La conjugación del verbo de la frase en el tiempo del tema */
const ES_TOPIC_T = { "Presente":"pres", "Ser y estar":"pres", "Verbos reflexivos":"pres", "Verbos como gustar":"pres", "Frecuencia":"pres", "Peticiones":"pres", "Si + presente":"pres", "Preferir":"pres", "Poder + infinitivo":"pres",
  "Pretérito":"pret", "Imperfecto":"imp", "Futuro":"fut", "Condicional":"cond", "Condicional de cortesía":"cond", "Subjuntivo":"subj", "Ojalá":"subj", "Puede que":"subj", "Es hora de que":"subj",
  "Si + imperfecto de subjuntivo":"isubj", "Imperativo":"imper", "Pretérito perfecto":"perf", "Pluscuamperfecto":"plus", "Estar + gerundio":"prog", "Ir a + infinitivo":"ira", "Futuro perfecto":"fperf", "Futuro con estar":"fprog" };
function esTopicForms(topic, A){
  if(!A.main) return null;
  const inf = A.inf, R = esConj(inf), T = ES_TOPIC_T[topic]; if(!T) return null;
  const pr = p => R.refl ? ES_REFL[p] + " " : "";
  const aux = (verb, tense, rest) => esConj(verb)[tense].map((h, p) => pr(p) + h + " " + rest);
  let forms, label;
  if(["pres","pret","imp","fut","cond","subj","isubj"].includes(T)){ forms = esRow(R, T); label = ES_T_NAME[T]; }
  else if(T === "imper"){ forms = esImper(R).map(([p, x]) => p + ": " + x); label = "imperativo"; }
  else if(T === "perf"){ forms = aux("haber", "pres", R.part); label = "pretérito perfecto"; }
  else if(T === "plus"){ forms = aux("haber", "imp", R.part); label = "pluscuamperfecto"; }
  else if(T === "fperf"){ forms = aux("haber", "fut", R.part); label = "futuro perfecto"; }
  else if(T === "prog"){ forms = aux("estar", "pres", R.ger); label = "estar + gerundio"; }
  else if(T === "fprog"){ forms = aux("estar", "fut", R.ger); label = "futuro con estar"; }
  else if(T === "ira"){ forms = esConj("ir").pres.map((h, p) => h + " a " + (R.refl ? R.base + ES_REFL[p] : R.base)); label = "ir a + infinitivo"; }
  return { inf, label, forms };
}

/* ---------- Género: artículos, sustantivos y adjetivos (masculino en azul, femenino en turquesa) ---------- */
const ES_DET = {};
[["el","m","s"],["la","f","s"],["los","m","p"],["las","f","p"],["un","m","s"],["una","f","s"],["unos","m","p"],["unas","f","p"],["del","m","s"],["al","m","s"],
 ["este","m","s"],["esta","f","s"],["estos","m","p"],["estas","f","p"],["ese","m","s"],["esa","f","s"],["esos","m","p"],["esas","f","p"],["aquel","m","s"],["aquella","f","s"],["aquellos","m","p"],["aquellas","f","p"],
 ["nuestro","m","s"],["nuestra","f","s"],["nuestros","m","p"],["nuestras","f","p"],["mucho","m","s"],["mucha","f","s"],["muchos","m","p"],["muchas","f","p"],["poco","m","s"],["poca","f","s"],["pocos","m","p"],["pocas","f","p"],
 ["otro","m","s"],["otra","f","s"],["otros","m","p"],["otras","f","p"],["todo","m","s"],["toda","f","s"],["todos","m","p"],["todas","f","p"],["algún","m","s"],["alguna","f","s"],["algunos","m","p"],["algunas","f","p"],
 ["ningún","m","s"],["ninguna","f","s"],["cuánto","m","s"],["cuánta","f","s"],["cuántos","m","p"],["cuántas","f","p"],["tanto","m","s"],["tanta","f","s"],["tantos","m","p"],["tantas","f","p"],["ambos","m","p"],["ambas","f","p"],["varios","m","p"],["varias","f","p"],
 ["mi","",""],["tu","",""],["su","",""],["mis","","p"],["tus","","p"],["sus","","p"],["cada","","s"],["qué","",""],["cualquier","","s"],...words("dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis veinte veinticinco treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento mil").map(w => [w,"","p"])
].forEach(([w, g, n]) => ES_DET[w] = { g, n });
const ES_PREADJ = new Set(words("primer primera primeros primeras segundo segunda tercer tercera último última últimos últimas buen buena buenos buenas mal mala malos malas gran grandes mejor mejores peor peores nuevo nueva nuevos nuevas pequeño pequeña mismo misma mismos mismas próximo próxima próximos próximas siguiente pleno plena verdadero verdadera medio media largo larga cierto cierta solo sola"));
const ES_FN = new Set(words("de a en con por para sin sobre entre hasta desde hacia contra según durante tras y o u e ni que se me te le lo nos les no ya muy más menos tan si cuando como donde dónde porque pero aunque también tampoco aquí ahí allí acá allá hoy ayer mañana ahora luego bien mal siempre nunca casi solo sólo todavía aún antes después pronto tarde temprano yo tú él ella usted ustedes nosotros nosotras ellos ellas quién quiénes cuál cuáles cómo cuándo qué por favor gracias hola adiós sí algo nada nadie alguien esto eso aquello"));
const ES_MASC_A = new Set(words("día días mapa mapas problema problemas programa programas sistema sistemas tema temas idioma idiomas clima planeta sofá drama poema tranvía pijama mediodía fantasma esquema dilema aroma diploma enigma panorama síntoma síntomas telegrama crucigrama"));
const ES_FEM_O = new Set(words("mano manos foto fotos moto motos radio"));
const ES_EL_FEM = new Set(words("agua hambre área arma alma aula águila hacha ala ancla hada"));
let ES_GDICT = null;
/* Adjetivos que no cambian con el género: solar, grande, verde, azul, feliz, joven, fácil, especial… */
const ES_INV_ADJ = new Set(words("solar grande verde azul gris feliz joven fácil difícil especial normal genial natural principal final general central local nacional internacional personal social total ideal real mayor menor mejor peor anterior posterior superior inferior exterior interior libre doble alegre triste fuerte suave caliente picante amable importante interesante elegante inteligente urgente diferente excelente increíble terrible horrible posible imposible probable responsable agradable disponible útil inútil ágil frágil común marrón cortés rosa naranja violeta turquesa"));
function esInvAdj(w, num){ const s = num === "p" ? w.replace(/es$/, "").replace(/s$/, "") : w; return ES_INV_ADJ.has(s) || ES_INV_ADJ.has(w) || (num !== "p" && /(ble|nte|al|ar|il|or)$/.test(w) && w.length > 4 && !/(ción|dor|tor)$/.test(w)); }
function esSing(w){ if(ES_GDICT && ES_GDICT[w]) return w; if(/ces$/.test(w)) return w.slice(0, -3) + "z"; if(/[^aeiou]es$/.test(w) && ES_GDICT && ES_GDICT[w.slice(0, -2)]) return w.slice(0, -2); if(/s$/.test(w)) return w.slice(0, -1); return w; }
function esGDict(){
  if(ES_GDICT) return ES_GDICT;
  const votes = {};
  PLACES.forEach(P => P.lv.forEach(L => L.forEach(f => {
    const A = esAnalyze(f[1], f[3], f[2], f[4]), vi = new Set(A.V.map(v => v.i)), T = A.T;
    T.forEach((x, i) => {
      const d = ES_DET[x.w]; if(!d || !d.g) return;
      let j = i + 1; while(T[j] && (ES_PREADJ.has(T[j].w) || ES_DET[T[j].w])) j++;
      const y = T[j]; if(!y || vi.has(j) || ES_FN.has(y.w) || !/^[a-záéíóúñü]+$/.test(y.w)) return;
      if(es_gap(f[1], T, i, j)) return;
      let g = d.g; if((x.w === "el" || x.w === "un") && ES_EL_FEM.has(y.w)) g = "f";
      const k = d.n === "p" ? y.w.replace(/(ces)$/, "z").replace(/([^aeiou])es$/, "$1").replace(/s$/, "") : y.w;
      (votes[k] = votes[k] || { m:0, f:0 })[g]++;
    });
  })));
  ES_GDICT = {};
  for(const k in votes) ES_GDICT[k] = votes[k].f > votes[k].m ? "f" : "m";
  ES_EL_FEM.forEach(w => ES_GDICT[w] = "f"); ES_MASC_A.forEach(w => ES_GDICT[w.replace(/s$/, "")] = "m"); ES_FEM_O.forEach(w => ES_GDICT[w.replace(/s$/, "")] = "f");
  return ES_GDICT;
}
function es_gap(s, T, i, j){ for(let k = i; k < j; k++){ if(/[,.;:!?¿¡()…—"]/.test(s.slice(T[k].b, T[k+1].a))) return true; } return false; }
function esRuleGender(w){
  const s = w.replace(/s$/, "");
  if(ES_MASC_A.has(w) || ES_MASC_A.has(s)) return "m";
  if(ES_FEM_O.has(w) || ES_FEM_O.has(s)) return "f";
  if(/(ción|sión|dad|tad|tud|umbre)(es)?$/.test(w)) return "f";
  if(/as?$/.test(w)) return "f";
  if(/os?$/.test(w)) return "m";
  return "";
}
/* Etiqueta cada palabra: artículo, sustantivo o adjetivo con su género y número */
const ES_GMEMO = new Map();
function esGender(es, A){
  if(ES_GMEMO.has(es)) return ES_GMEMO.get(es);
  const D = esGDict(), T = A.T, vi = new Set(A.V.map(v => v.i)), G = T.map(() => null), groups = [];
  const nounG = (w, n) => { const k = n === "p" ? esSing(w) : w; return D[k] || D[w] || ""; };
  for(let i = 0; i < T.length; i++){
    if(G[i] || vi.has(i)) continue;
    const d = ES_DET[T[i].w];
    let a = i, j = i, gd = "", nd = "";
    if(d){ while(T[j] && ES_DET[T[j].w] && !vi.has(j)){ const dd = ES_DET[T[j].w]; if(dd.g) gd = dd.g; if(dd.n) nd = dd.n; j++; } }
    while(T[j] && ES_PREADJ.has(T[j].w)) j++;
    const y = T[j];
    if(!y || vi.has(j) || ES_FN.has(y.w) || ES_DET[y.w] || es_gap(es, T, a, j)) { continue; }
    if(!d && j === i && !D[esSing(y.w)] && !D[y.w]) continue;           // palabra suelta: solo si la conocemos del libro
    if(!d && j > i && !D[esSing(y.w)] && !D[y.w]) continue;
    const num = nd || (/s$/.test(y.w) && !/(is|us)$/.test(y.w) ? "p" : "s");
    let g = nounG(y.w, num) || gd || esRuleGender(y.w);
    if(gd && (T[a].w === "el" || T[a].w === "un") && ES_EL_FEM.has(y.w)) g = "f";
    if(!g) continue;
    const grp = { a, n:j, g, num, det:d ? T.slice(a, j).filter(x => ES_DET[x.w]).map(x => x.w) : [], noun:y.w, adj:[] };
    for(let k = a; k < j; k++) G[k] = { role: ES_DET[T[k].w] ? "det" : "adj", g, grp };
    G[j] = { role:"noun", g, grp };
    // adjetivo pegado detrás que concuerda: agua fría, carro rojo
    const z = T[j+1];
    if(z && !vi.has(j+1) && !ES_FN.has(z.w) && !ES_DET[z.w] && !es_gap(es, T, j, j+1) && !D[esSing(z.w)] &&
       (((g === "f" && (num === "p" ? /as$/ : /a$/).test(z.w)) || (g === "m" && (num === "p" ? /os$/ : /o$/).test(z.w))) || esInvAdj(z.w, num)) && z.w.length > 2 && z.t[0] === z.t[0].toLowerCase()){
      G[j+1] = { role:"adj", g, grp }; grp.adj.push(z.w); j++;
    }
    groups.push(grp); i = j;
  }
  // adjetivo después de ser / estar / sentirse / quedarse: La comida está deliciosa · Estoy cansado
  const notes = [];
  A.V.forEach(v => {
    if(!["ser","estar","sentir","quedar","parecer","poner"].includes(v.c.inf)) return;
    let k = v.i + 1; while(T[k] && ["muy","tan","bastante","demasiado","súper","más","menos","algo","un","poco","medio","casi","ya","todavía","no"].includes(T[k].w)) k++;
    const z = T[k]; if(!z || G[k] || vi.has(k) || ES_FN.has(z.w) || ES_DET[z.w] || D[esSing(z.w)] || es_gap(es, T, v.i, k) || z.w.length < 4) return;
    const m = z.w.match(/(o|a|os|as)$/); if(!m) return;
    const g = /a/.test(m[1]) ? "f" : "m", num = /s$/.test(m[1]) ? "p" : "s";
    const subj = [...groups].reverse().find(x => x.n < v.i);
    if(subj && (subj.g !== g || subj.num !== num)) return;
    G[k] = { role:"padj", g, subj }; notes.push({ w:z.w, g, num, subj, k, person: v.c.p });
  });
  const r = { G, groups, notes };
  ES_GMEMO.set(es, r); return r;
}
/* Frase en HTML con colores de género y el verbo marcado */
function esRich(es, A, span){
  const GR = esGender(es, A), T = A.T; let out = "", pos = 0;
  const spans = !span ? [] : Array.isArray(span[0]) ? span : [span];
  T.forEach((x, i) => {
    out += esc(es.slice(pos, x.a));
    if(spans.some(s => s[0] === i)) out += "<mark>";
    const g = GR.G[i];
    const neutral = g && g.role === "det" && ES_DET[x.w] && !ES_DET[x.w].g;
    out += g && !neutral ? `<span class="g-${g.g}${g.role === "det" ? " gdet" : ""}">${esc(x.t)}</span>` : esc(x.t);
    if(spans.some(s => s[1] === i)) out += "</mark>";
    pos = x.b;
  });
  return out + esc(es.slice(pos));
}
/* Palabra por palabra: la función de cada parte de la frase */
const ES_ROLE_W = {
  prep: words("de a en con por para sin sobre entre hasta desde hacia contra según durante tras del al"),
  pron: words("me te se le lo la nos les los las yo tú él ella usted ustedes nosotros nosotras ellos ellas mí ti conmigo contigo algo nada nadie alguien esto eso"),
  q: words("qué dónde cuándo cómo cuánto cuánta cuántos cuántas quién quiénes cuál cuáles adónde"),
  conj: words("y o u e ni pero que porque aunque si cuando mientras pues sino como"),
  adv: words("no ya muy más menos tan aquí ahí allí acá allá hoy ayer mañana ahora luego bien mal siempre nunca casi solo todavía aún antes después pronto tarde temprano también tampoco jamás quizás tal vez enseguida mucho poco demasiado bastante")
};
const ES_ROLE_NAME = { det:"artículo", noun:"sustantivo", verb:"verbo", main:"verbo principal", prep:"preposición", pron:"pronombre", q:"pregunta", conj:"conector", adv:"adverbio", padj:"adjetivo", word:"palabra", expr:"expresión" };
function esChunks(es, A){
  const GR = esGender(es, A), T = A.T, vmap = new Map(A.V.map(v => [v.i, v])), out = [];
  const roleOf = w => Object.keys(ES_ROLE_W).find(k => ES_ROLE_W[k].includes(w));
  for(let i = 0; i < T.length; i++){
    const g = GR.G[i];
    if(g && g.grp && (g.role === "det" || g.role === "adj" || g.role === "noun") && g.grp.a === i){
      const grp = g.grp, end = Math.max(grp.n, ...[grp.n + grp.adj.length]);
      out.push({ text:T.slice(i, end + 1).map(x => x.t).join(" "), role:"noun", g:grp.g, num:grp.num, grp }); i = end; continue;
    }
    if(g && g.role === "padj"){ out.push({ text:T[i].t, role:"padj", g:g.g }); continue; }
    if(g && g.role === "noun"){ out.push({ text:T[i].t, role:"noun", g:g.g, num:g.grp.num, grp:g.grp }); continue; }
    const v = vmap.get(i);
    if(v){ const d = esDescribe(v); out.push({ text:T[i].t, role: A.main && A.main.i === i ? "main" : "verb", extra:`${d.inf} · ${d.tense}${d.per ? " · " + d.per : ""}` }); continue; }
    if(T[i].w === "por" && T[i+1]?.w === "favor"){ out.push({ text:T[i].t + " " + T[i+1].t, role:"expr", extra:"please" }); i++; continue; }
    const r = /mente$/.test(T[i].w) ? "adv" : roleOf(T[i].w) || "word";
    out.push({ text:T[i].t, role:r, extra: T[i].w === "del" ? "de + el" : T[i].w === "al" ? "a + el" : "" });
  }
  return out;
}
/* Notas de género en inglés, claras y concretas para cada sustantivo de la frase */
function esGenderNotes(es, A){
  const GR = esGender(es, A), seen = new Set(), out = [];
  const G = g => g === "f" ? "feminine" : "masculine";
  const arts = (g, num) => g === "f" ? (num === "p" ? "las / unas" : "la / una") : (num === "p" ? "los / unos" : "el / un");
  GR.groups.forEach(grp => {
    const w = grp.noun; if(seen.has(w)) return; seen.add(w);
    const s = grp.num === "p" ? esSing(w) : w, full = grp.det.concat([w]).join(" ");
    let why;
    if(ES_EL_FEM.has(s)) why = `<b>${esc(s)}</b> is feminine, but it takes <b>el</b> in the singular because it starts with a stressed a-: el ${esc(s)} fría, las ${esc(s)}s.`;
    else if(ES_MASC_A.has(s) || ES_MASC_A.has(w)) why = `<b>${esc(s)}</b> ends in -a but is masculine: el ${esc(s)}. Learn it as an exception.`;
    else if(ES_FEM_O.has(s) || ES_FEM_O.has(w)) why = `<b>${esc(s)}</b> ends in -o but is feminine: la ${esc(s)}. Learn it as an exception.`;
    else if(/(ción|sión|dad|tad|tud|umbre)$/.test(s)) why = `Nouns ending in -ción, -sión, -dad, -tad, -tud and -umbre are always feminine.`;
    else if(grp.g === "f" && /a$/.test(s)) why = `Most nouns ending in <b>-a</b> are feminine.`;
    else if(grp.g === "m" && /o$/.test(s)) why = `Most nouns ending in <b>-o</b> are masculine.`;
    else why = `<b>${esc(s)}</b> doesn't follow the -o / -a rule: learn it with its article (${grp.g === "f" ? "la" : "el"} ${esc(s)}).`;
    const neutral = grp.det.filter(d => ES_DET[d] && !ES_DET[d].g);
    const extra = [];
    if(grp.det.includes("del")) extra.push("<b>del</b> = de + el.");
    if(grp.det.includes("al")) extra.push("<b>al</b> = a + el.");
    if(neutral.length) extra.push(`<b>${esc(neutral[0])}</b> doesn't change for gender, but the noun is still ${G(grp.g)}: ${grp.g === "f" ? "la" : "el"} ${esc(s)}.`);
    if(grp.adj.length) extra.push(/[oa]s?$/.test(grp.adj[0]) && !esInvAdj(grp.adj[0], grp.num)
      ? `The adjective <b>${esc(grp.adj[0])}</b> agrees with it (${G(grp.g)}${grp.num === "p" ? " plural" : ""}).`
      : `The adjective <b>${esc(grp.adj[0])}</b> has the same form for masculine and feminine (el protector solar · la energía solar); it only changes for plural.`);
    const ar = ES_EL_FEM.has(s) && grp.num !== "p" ? "el / un (singular only)" : arts(grp.g, grp.num);
    out.push({ g:grp.g, head:`${esc(full)}`, text:`${G(grp.g)} ${grp.num === "p" ? "plural" : "singular"} · articles: ${ar}. ${why} ${extra.join(" ")}` });
  });
  GR.notes.forEach(n => {
    const other = n.g === "m" ? n.w.replace(/o(s?)$/, "a$1") : n.w.replace(/a(s?)$/, "o$1");
    out.push({ g:n.g, head:esc(n.w), text: n.subj
      ? `The adjective agrees with <b>${esc(n.subj.det.concat([n.subj.noun]).join(" "))}</b>: ${G(n.g)}${n.num === "p" ? " plural" : ""}.`
      : [0, 1, 3].includes(n.person)
        ? `${n.g === "m" ? "Masculine form: a man says <b>" + esc(n.w) + "</b>, a woman says <b>" + esc(other) + "</b>." : "Feminine form: a woman says <b>" + esc(n.w) + "</b>, a man says <b>" + esc(other) + "</b>."}`
        : `${n.g === "m" ? "Masculine form" : "Feminine form"}${n.num === "p" ? " plural" : ""}. With a ${n.g === "m" ? "feminine" : "masculine"} noun it would be <b>${esc(other)}</b>.` });
  });
  return out;
}

/* ---------- Primera línea de la explicación: la frase con su estructura gramatical marcada ---------- */
const ES_PER_SHORT = ["yo", "tú", "él / ella", "nosotros", "ellos / ustedes"];
const ES_T_SHORT = { pres:"presente", pret:"pretérito", imp:"imperfecto", fut:"futuro", cond:"condicional", subj:"subjuntivo", isubj:"imperf. subjuntivo",
  ger:"gerundio", part:"participio", inf:"infinitivo", tu:"imperativo tú", ud:"imperativo usted", uds:"imperativo ustedes" };
const ES_WEATHER = new Set(words("llover nevar granizar tronar amanecer anochecer lloviznar"));
const esAmbig = v => (v.c.p === 0 || v.c.p === 2) && v.all.some(z => z.inf === v.c.inf && z.t === v.c.t && z.p === (v.c.p === 0 ? 2 : 0));
const ES_IO = { me:"a mí", te:"a ti", le:"a él / ella", nos:"a nosotros", les:"a ellos" };
function esAnnotate(es, A, foc){
  const T = A.T, GR = esGender(es, A), vmap = new Map(A.V.map(v => [v.i, v])), seg = [];
  const struct = new Map();   // índice de palabra -> etiqueta de estructura
  const w = i => T[i]?.w || "";
  const isV = i => vmap.has(i);
  const vInf = i => vmap.get(i)?.c.inf;
  T.forEach((x, i) => {
    const p = w(i-1), n = w(i+1);
    if(x.w === "a" && vInf(i-1) === "ir" && vmap.get(i+1)?.c.t === "inf") struct.set(i, "ir a + infinitivo");
    else if(x.w === "que" && (vInf(i-1) === "tener" || p === "hay") && vmap.get(i+1)?.c.t === "inf") struct.set(i, "obligación");
    else if(x.w === "que" && vmap.get(i+1)?.c.t === "subj" || (x.w === "que" && ["me","te","se","le","nos","les","lo","la","no"].includes(n) && vmap.get(i+2)?.c.t === "subj")) struct.set(i, "que + subjuntivo");
    else if(x.w === "de" && ["acabar","deber","dejar","tratar"].includes(vInf(i-1)) && vmap.get(i+1)?.c.t === "inf") struct.set(i, vInf(i-1) + " de");
    else if(x.w === "a" && ["volver","empezar","comenzar","aprender","ayudar","acostumbrar"].includes(vInf(i-1)) && vmap.get(i+1)?.c.t === "inf") struct.set(i, vInf(i-1) + " a");
    else if(x.w === "si" && (i === 0 || /[,;¿¡]\s*$/.test(es.slice(0, x.a)) || ["pregunto","preguntaba","sabe","sabes","saber"].includes(p))) struct.set(i, ["pregunto","preguntaba","sabe","sabes","saber"].includes(p) ? "si = whether" : "si = if");
    else if(x.w === "ojalá") struct.set(i, "deseo + subjuntivo");
    else if(ES_NEG.has(x.w) && esNegPair(T, A, i)) struct.set(i, "doble negación");
    else if(x.w === "no" && (isV(i+1) || (["me","te","se","le","nos","les","lo","la","los","las"].includes(n) && isV(i+2)))) struct.set(i, "negación");
    else if(["me","te","se","le","nos","les","lo","la","los","las"].includes(x.w) && (isV(i+1) || (["me","te","se","le","lo","la","los","las"].includes(n) && isV(i+2))) && !(GR.G[i])){
      const vi = isV(i+1) ? i+1 : i+2, v = vmap.get(vi);
      if(ES_GUSTAR.has(v.c.inf) && ES_IO[x.w]) struct.set(i, ES_IO[x.w]);
      else if(x.w === "se" && !ESV[v.c.inf + "se"] && (v.c.p === 2 || v.c.p === 4)) struct.set(i, "se impersonal");
      else if(["me","te","se","nos"].includes(x.w) && ESV[v.c.inf + "se"] !== undefined) struct.set(i, "reflexivo");
      else struct.set(i, ["lo","la","los","las"].includes(x.w) ? "objeto directo" : ["le","les"].includes(x.w) ? "objeto indirecto" : "pronombre");
    }
    else if(["qué","dónde","cuándo","cómo","cuánto","cuánta","cuántos","cuántas","quién","quiénes","cuál","cuáles","adónde"].includes(x.w)) struct.set(i, "pregunta");
    else if(["aunque","porque","pero","cuando","mientras","sino"].includes(x.w)) struct.set(i, "conector");
    else if(["que","donde","cuyo","cuya","cuyos","cuyas","quien"].includes(x.w) && GR.G[i-1] && GR.G[i-1].role !== "det") struct.set(i, "relativo");
  });
  // sujeto implícito: el español omite yo, tú, nosotros
  const firstFin = A.V.find(v => !["inf","ger","part"].includes(v.c.t));
  let implicit = null;
  if(firstFin){
    const before = T.slice(0, firstFin.i).map(x => x.w);
    const hasSubj = before.some(b => ["yo","tú","él","ella","usted","nosotros","nosotras","ellos","ellas","ustedes"].includes(b)) || GR.groups.some(g => g.n < firstFin.i);
    const pr = firstFin.c.t === "tu" ? "tú" : firstFin.c.t === "ud" ? "usted" : firstFin.c.t === "uds" ? "ustedes" : [0, 1, 3].includes(firstFin.c.p) && !firstFin.c.hay && !esAmbig(firstFin) && !ES_WEATHER.has(firstFin.c.inf) ? ["yo","tú","","nosotros"][firstFin.c.p] : "";
    if(!hasSubj && pr && !/[¿?]/.test(es.slice(0, T[firstFin.i].a)) ){
      let at = firstFin.i; while(at > 0 && !/[,;:.!?¿¡]/.test(es.slice(T[at-1].b, T[at].a)) && ((struct.get(at-1) && ["negación","reflexivo","pronombre","objeto directo","objeto indirecto","a mí","a ti","a él / ella","a nosotros","a ellos"].includes(struct.get(at-1))) || ES_ROLE_W.adv.includes(T[at-1].w))) at--;
      implicit = { at, text:"(" + pr + ")" };
    }
  }
  const labelV = v => { const z = v.c, t = ES_T_SHORT[z.t] || z.t; const per = z.hay ? "there is / are" : ES_WEATHER.has(z.inf) ? "impersonal" : esAmbig(v) ? "yo / él / ella" : (z.p >= 0 && !["tu","ud","uds","inf","ger","part"].includes(z.t)) ? ES_PER_SHORT[z.p] : "";
    return `${z.hay ? "hay" : z.inf} · ${t}${per ? " · " + per : ""}`; };
  const fspans = foc ? foc.spans : [], done = new Set();
  for(let i = 0; i < T.length; i++){
    const pre = es.slice(i === 0 ? 0 : T[i-1].b, T[i].a);
    const fs = fspans.find(s => s[0] === i);
    if(fs){
      const lead0 = (pre.match(/[¿¡(«"]+\s*$/) || [""])[0];
      if(implicit && implicit.at === i) seg.push({ text:implicit.text, label:"sujeto implícito", cls:"a-imp" });
      const tail0 = (fs[1] + 1 < T.length ? es.slice(T[fs[1]].b, T[fs[1]+1].a) : es.slice(T[fs[1]].b)).replace(/\s*[¿¡(«"]+\s*$/, "").trim();
      seg.push({ text: esc(lead0.trim()) + esc(T.slice(fs[0], fs[1] + 1).map(x => x.t).join(" ")) + esc(tail0), label: foc.label, cls:"a-prep" });
      for(let k = fs[0]; k <= fs[1]; k++) done.add(k);
      i = fs[1]; continue;
    }
    const lead = (pre.match(/[¿¡(«"]+\s*$/) || [""])[0];
    if(implicit && implicit.at === i) seg.push({ text:implicit.text, label:"sujeto implícito", cls:"a-imp" });
    const g = GR.G[i];
    let j = i, text, label = "", cls = "";
    if(g && g.grp && g.role === "adj" && i > g.grp.n){
      // adjetivo detrás del sustantivo: su propia etiqueta
      const inv = esInvAdj(T[i].w, g.grp.num) || !/[oa]s?$/.test(T[i].w);
      text = `<span class="g-${g.g}">${esc(T[i].t)}</span>`; label = "adjetivo · " + (inv ? "masc. y fem." : (g.g === "f" ? "fem." : "masc.") + (g.grp.num === "p" ? " plural" : "")); cls = "a-n" + g.g;
    } else if(g && g.grp && g.role !== "padj" && (g.grp.a === i || done.has(i - 1))){
      j = g.grp.n;
      if(j < i) j = i;
      text = T.slice(i, j + 1).map((x, k) => { const gg = GR.G[i + k]; const neu = gg && gg.role === "det" && ES_DET[x.w] && !ES_DET[x.w].g; return gg && !neu ? `<span class="g-${gg.g}${gg.role === "det" ? " gdet" : ""}">${esc(x.t)}</span>` : esc(x.t); }).join(" ");
      label = (g.grp.g === "f" ? "fem." : "masc.") + (g.grp.num === "p" ? " plural" : ""); cls = "a-n" + g.grp.g;
    } else if(g && g.role === "padj"){
      text = `<span class="g-${g.g}">${esc(T[i].t)}</span>`; label = "adjetivo " + (g.g === "f" ? "fem." : "masc."); cls = "a-n" + g.g;
    } else if(ES_DEM.has(T[i].w) && isV(i+1)){
      const gg = ES_DET[T[i].w].g; text = `<span class="g-${gg}">${esc(T[i].t)}</span>`; label = "pronombre " + (gg === "f" ? "fem." : "masc."); cls = "a-n" + gg;
    } else if(isV(i)){
      const v = vmap.get(i), main = A.main && A.main.i === i;
      text = esc(T[i].t); label = labelV(v); cls = main ? "a-main" : "a-verb";
    } else if(struct.has(i)){
      text = esc(T[i].t); label = struct.get(i); cls = "a-st";
    } else { text = esc(T[i].t); label = esWordRole(T, i, GR, A); }
    const tail = (j + 1 < T.length ? es.slice(T[j].b, T[j+1].a) : es.slice(T[j].b)).replace(/\s*[¿¡(«"]+\s*$/, "").trim();
    seg.push({ text: esc(lead.trim()) + text + esc(tail), label, cls });
    i = j;
  }
  return seg;
}

/* Busca en la frase las preposiciones de un uso (pueden ser varias palabras: debajo de, a pesar de) */
function esFocus(A, focus){
  const out = [], T = A.T, used = new Set();
  (focus || []).map(x => x.split(" ")).sort((a, b) => b.length - a.length).forEach(ws => {
    for(let i = 0; i + ws.length <= T.length; i++){
      if(ws.every((w, k) => T[i+k].w === w && !used.has(i+k))){ out.push([i, i + ws.length - 1]); for(let k = 0; k < ws.length; k++) used.add(i+k); if(ws.length > 1 || out.length) break; }
    }
  });
  return out.sort((a, b) => a[0] - b[0]);
}

/* Etiqueta para las palabras que no son verbo, sustantivo ni parte de la estructura */
function esWordRole(T, i, GR, A){
  const x = T[i], w = x.w, prev = T[i-1]?.w, next = T[i+1]?.w;
  if(w === "por" && next === "favor") return "expresión (please)";
  if(w === "favor" && prev === "por") return "expresión (please)";
  if(/^\d/.test(w) || (ES_DET[w] && !ES_DET[w].g && /^(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|cien|ciento|mil)$/.test(w))) return "número";
  if(w === "del") return "preposición · de + el";
  if(w === "al") return "preposición · a + el";
  if(ES_ROLE_W.prep.includes(w)) return "preposición";
  if(ES_ROLE_W.q.includes(w)) return "pregunta";
  if(ES_ROLE_W.conj.includes(w)) return "conector";
  if(ES_ROLE_W.adv.includes(w) || /mente$/.test(w)) return "adverbio";
  if(["mi","tu","su","mis","tus","sus","nuestro","nuestra"].includes(w)) return "posesivo";
  if(ES_ROLE_W.pron.includes(w) || ["esto","eso","aquello","algo","nada","nadie","alguien","todo","todos"].includes(w)) return "pronombre";
  if(["hola","adiós","gracias","perdón","oye","ojo","ay","uy","caramba","bueno","claro","sí","ok","vale"].includes(w)) return "expresión";
  if(ES_DET[w]) return "determinante";
  if(i > 0 && x.t[0] !== x.t[0].toLowerCase()) return "nombre propio";
  if(i === 0 && /^[A-ZÁÉÍÓÚÑ]/.test(x.t) && !/[aeo]s?$/.test(w) && T.length > 1 && T[1].t[0] !== T[1].t[0].toLowerCase()) return "nombre propio";
  if(GR.G[i-1] && /(o|a|os|as|e|es|l|les|r|res|z|ces)$/.test(w)) return "adjetivo";
  // después de ser / estar / parecer (o de muy, tan…) viene un adjetivo: son dulces, está lleno
  const pv = A && A.V.find(v => v.i === i - 1 || (v.i === i - 2 && ["muy","tan","más","menos","bastante","demasiado","súper"].includes(prev)));
  if((pv && ["ser","estar","parecer","quedar","sentir","poner"].includes(pv.c.inf)) || ["muy","tan","bastante","demasiado"].includes(prev)) return /[oa]s?$/.test(w) && !esInvAdj(w, /s$/.test(w) ? "p" : "s") ? "adjetivo · " + (/as?$/.test(w) ? "fem." : "masc.") : "adjetivo · masc. y fem.";
  if(/(ción|sión|dad|tad|ez|eza|ura|aje|miento|or|ista)s?$/.test(w)) return "sustantivo";
  if(/(oso|osa|ivo|iva|ble|al|ante|ente|ico|ica|ado|ada|ido|ida)s?$/.test(w)) return "adjetivo";
  return "sustantivo";
}

/* Doble negación: No tengo nada · No viene nadie · No lo veo nunca */
const ES_NEG = new Set(words("nada nadie nunca jamás ningún ninguna ninguno ningunos ningunas tampoco ni"));
function esNegPair(T, A, i){
  // hay un "no" antes, con un verbo entre los dos
  for(let k = i - 1; k >= 0; k--){ if(T[k].w === "no") return A.V.some(v => v.i > k && v.i < i); if(/[.;!?]/.test(T[k].t)) break; }
  return false;
}
const ES_NEG_EN = { nada:"nothing / anything", nadie:"nobody / anybody", nunca:"never / ever", "jamás":"never ever", "ningún":"no / any", ninguna:"no / any (fem.)", ninguno:"none / any", tampoco:"neither / either", ni:"nor / not even" };
function esNegNote(es, A){
  const T = A.T, pairs = [], first = [];
  T.forEach((x, i) => {
    if(!ES_NEG.has(x.w)) return;
    if(esNegPair(T, A, i)) pairs.push(x.w);
    else if(A.V.some(v => v.i > i) && !T.slice(0, i).some(y => y.w === "no") && x.w !== "ni") first.push(x.w);
  });
  if(pairs.length){
    const w = pairs[0], wi = T.findIndex(x => x.w === w), ni = T.slice(0, wi).map(x => x.w).lastIndexOf("no");
    const ex = es.slice(T[ni].a, T[wi].b);
    return `<b>Double negation.</b> Spanish keeps <b>no</b> before the verb <i>and</i> adds <b>${esc(w)}</b> (${esc(ES_NEG_EN[w] || "")}) after it: <i>${esc(ex.charAt(0).toUpperCase() + ex.slice(1))}</i> — literally “not … ${esc((ES_NEG_EN[w] || "").split(" / ")[0])}”. In Spanish this is correct, not a mistake. If ${esc(w)} goes before the verb, drop <b>no</b>: <i>${w === "nunca" ? "Nunca fumo" : w === "nadie" ? "Nadie vino" : w === "nada" ? "Nada me sorprende" : w === "tampoco" ? "Yo tampoco voy" : "Nunca fumo"}</i>.`;
  }
  if(first.length){
    const w = first[0];
    return `<b>Negative word first.</b> When <b>${esc(w)}</b> (${esc(ES_NEG_EN[w] || "")}) goes before the verb, Spanish doesn't need <b>no</b>. After the verb, you need both: <i>${w === "nunca" ? "Nunca fumo = No fumo nunca" : w === "nadie" ? "Nadie vino = No vino nadie" : w === "nada" ? "Nada me gusta = No me gusta nada" : w === "tampoco" ? "Yo tampoco voy = Yo no voy tampoco" : "Nunca llego tarde = No llego nunca tarde"}</i> (double negation).`;
  }
  return "";
}
