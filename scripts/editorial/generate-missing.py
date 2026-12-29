# -*- coding: utf-8 -*-
"""설명이 없는 제품의 productEditorial 초안을 만든다(2026-12-29).
제품별 특징 문장(ANGLES)은 손으로 쓰고, 수치·순위·같은 라인 비교는 지금 데이터에서 계산한다.
사용: python -X utf8 scripts/editorial/generate-missing.py  → .tmp-ed1229-new.json"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import recount
ROOT = Path(__file__).resolve().parents[2]
D = recount.load_version(None)
CAT = {r["slug"]: c for c, rs in D.items() for r in rs}
P = {r["slug"]: r for rs in D.values() for r in rs}
ED = json.loads((ROOT / "app/data/productEditorial.json").read_text(encoding="utf-8"))
ANGLES = json.loads((ROOT / "scripts/editorial/angles-1229.json").read_text(encoding="utf-8"))
WORD = {"drink": "음료", "bar": "단백질 바", "shake": "쉐이크", "yogurt": "요거트", "soymilk": "두유", "powder": "파우더", "chicken": "닭가슴살 제품", "snack": "과자"}
UNIT = {"drink": "한 병", "bar": "한 개", "shake": "한 포", "yogurt": "한 통", "soymilk": "한 팩", "powder": "1회", "chicken": "한 팩", "snack": "한 봉"}
LINES = [["macplan-daily-nutrition-drink-"], ["labnosh-protein-perfect-"], ["ultive-protein-", "ultive-vegan-protein-"], ["quest-nutrition-"], ["harim-chicken-proteinbar-"], ["flymill-proteinbar-"], ["newcare-allprotein-crunch-bar-"], ["balance-meal-protein-bar-"],
 ["kindabite-protein-shake-"], ["hymune-active-protein-shake-"], ["labnosh-proteinshake-"], ["pulmuone-protein-solution-"], ["myoptimal-protein-shake-"], ["lalasweet-protein-shake-"], ["macplan-daily-protein-shake-"],
 ["greekday-bowl-"], ["greekday-signature-"], ["honestgreek-"], ["aphrogreek-"], ["who-"], ["namyang-bulgaris-"], ["maeil-bio-greek-delight-", "maeil-bio-greek-unsweetened-80"], ["erom-"], ["seoulmilk-"],
 ["calobye-perfect-powershake-wheypack-"], ["calobye-perfect-powershake-mix-"], ["calobye-perfect-powershake-choco-2000", "calobye-perfect-powershake-strawberry-2000", "calobye-perfect-powershake-banana-2000"], ["calobye-balance-powershake-isolate-"], ["syntha6-"], ["on-goldstandard-"], ["sp-sports-isp-"], ["hymune-protein-balance-l-608", "hymune-protein-balance-savory-304", "hymune-protein-balance-dietcare-304"], ["progainer-egg-protein-"],
 ["harim-matdak-"], ["harim-sousvide-"], ["harim-kaljip-"], ["harim-edak-"], ["goobne-crispy-"], ["thehealthy-"], ["crunteen-"], ["kindabite-gourmet-"], ["kindabite-mini-"]]
n = recount.num
def f(v): return f"{round(v, 1):g}"
def josa(w, a, b):
    m = re.findall(r"[가-힣0-9A-Za-z]", w); c = m[-1] if m else "가"
    if "가" <= c <= "힣": return a if (ord(c) - 0xAC00) % 28 else b
    return a if c in "013678LMNRg" else b
def sug(r):
    lab = r.get("sugarLabel")
    if lab: return lab
    return f"{f(n(r.get('sugar')))}g"
def disp(r):
    x = r["name"].strip(); b = r["brand"].strip()
    x = re.sub(r"\s*\d+(?:\.\d+)?(?:g|mL|ml|kg)$", "", x)
    return x if x.startswith(b) or b.split()[-1] in x.split()[0:2] else f"{b} {x}"
def flav(r):
    m = re.search(r"\(([^)]+)\)", r["name"])
    return m.group(1) if m else (r.get("flavor") or disp(r))
def line(slug):
    for L in LINES:
        if any(slug.startswith(p) for p in L):
            return [s for s in P if CAT[s] == CAT[slug] and any(s.startswith(p) for p in L)]
    return [slug]
def big(r): 
    m = re.match(r"([\d.]+)", r.get("capacity") or ""); return CAT[r["slug"]] == "yogurt" and m and float(m.group(1)) > 200
def gram(r): return float(re.match(r"([\d.]+)", r["capacity"]).group(1))
def dist(a, b):
    k = ("proteinPer100g",) if CAT[a["slug"]] == "yogurt" else ()
    t = 0
    for key, w in (("proteinPerServing", 4), ("calories", .25), ("sugar", 2), ("sodium", .02)):
        x, y = n(a.get(key)), n(b.get(key))
        t += abs((x or 0) - (y or 0)) * w + (3 if (x is None) != (y is None) else 0)
    for g in ("variant", "powderType", "yogurtType"):
        if a.get(g) != b.get(g): t += 6
    return t
def compare(slug):
    r = P[slug]; L = [s for s in line(slug) if s != slug]
    sib = sorted(L, key=lambda s: dist(r, P[s]))[:2]
    oth = sorted((s for s in P if CAT[s] == CAT[slug] and s != slug and s not in L and P[s]["brand"] != r["brand"]), key=lambda s: dist(r, P[s]))
    return (sib + oth)[:3]
def sib_point(slug, v):
    r = P[slug]; L = [s for s in line(slug) if s != slug and P[s].get("capacity", "").split()[0] [:1]]
    if not L: 
        o = P[compare(slug)[0]]; lab = f"다른 브랜드의 {disp(o)}"
    else:
        o = P[min(L, key=lambda s: dist(r, P[s]))]; same = o.get("capacity") == r.get("capacity")
        lab = f"같은 라인 {flav(o)}" if "(" in o["name"] else disp(o)
        if not same: lab += f"({o.get('capacity')})"
    if CAT[slug] == "yogurt" and o.get("capacity") != r.get("capacity") and abs(gram(o) / gram(r) - 1) > .2:
        q = lambda x, key: n(x['proteinPer100g']) if key == 'proteinPerServing' and n(x.get('proteinPer100g')) else n(x.get(key)) / gram(x) * 100
        return f"{lab}{josa(lab, '과', '와')} 100g 기준으로 비교하면 단백질은 {f(q(r, 'proteinPerServing'))}g과 {f(q(o, 'proteinPerServing'))}g, 열량은 {f(q(r, 'calories'))}kcal와 {f(q(o, 'calories'))}kcal입니다."
    k, k2, p, p2, na, na2, s, s2 = (n(x.get(q)) for q in ("calories", "proteinPerServing", "sodium", "sugar") for x in (r, o))
    out = []
    if p == p2: out.append(f"단백질은 {f(p)}g으로 같고")
    else: out.append(f"단백질이 {f(abs(p - p2))}g {'많고' if p > p2 else '적고'}")
    out.append(f"열량은 같습니다" if k == k2 else f"열량은 {f(abs(k - k2))}kcal {'높습니다' if k > k2 else '낮습니다'}")
    a = f"{lab}{josa(lab, '과', '와')} 비교하면 " + (f"단백질 {f(p)}g과 열량 {f(k)}kcal가 같습니다" if p == p2 and k == k2 else ", ".join(out))
    if s is not None and s2 is not None and v % 2 == 0: a += f" 당류는 {sug(r)}{'과' if sug(r).endswith(('g', '만')) else '와'} {sug(o)}입니다." if s != s2 else ("" if na == na2 else f" 나트륨은 {f(na)}mg과 {f(na2)}mg입니다.")
    elif na != na2: a += f" 나트륨은 {f(na)}mg과 {f(na2)}mg입니다."
    return re.sub(r"니다 (?=당류|나트륨)", "니다. ", a) if a.endswith(".") else a + "."
def rank_point(slug, v):
    c = CAT[slug]; r = P[slug]; rows = D[c]
    m = "protein100" if c in ("yogurt", "chicken") else "density"
    if c == "bar" and v % 2: m = "protein"
    if c == "snack": m = "density"; rows = [x for x in rows if x.get("variant") == r.get("variant")]
    st = recount.stats(rows, slug, m); w = WORD[c] if c != "snack" else f"단백질 {r['variant']}"
    lab = {"protein100": "100g당 단백질", "density": "100kcal당 단백질", "protein": "한 개 단백질"}[m]
    pos = f"{'공동 ' if st['tie'] else ''}{st['rank']}번째"
    if st["rank"] > st["n"] / 2: return f"{lab}은 {f(st['value'])}g이고, 등록된 {w} 가운데 이보다 많은 제품은 {st['better']}개입니다."
    if st["rank"] == 1: return f"{lab}은 {f(st['value'])}g으로, 등록된 {w} 중 가장 많습니다{'(공동 1위)' if st['tie'] else ''}."
    if v % 3 == 0: return f"{lab}은 {f(st['value'])}g으로, 등록된 {w} 중 {pos}로 많습니다."
    if v % 3 == 1: return f"등록된 {w}{josa(w, '을', '를')} {lab}이 많은 순서로 세우면 {pos}입니다({f(st['value'])}g)."
    return f"{lab} {f(st['value'])}g은 등록된 {w} 가운데 {pos}로 많은 값입니다."
def comp_point(slug, v):
    r = P[slug]; c = CAT[slug]; nb = r.get("nutritionPerBottle") or {}
    p, k, fat, carb, fib = n(r["proteinPerServing"]), n(r["calories"]), n(r.get("fat")), n(nb.get("carbsG")), n(nb.get("fiberG"))
    if c == "powder":
        sv, ct = n(r.get("servingSizeG")), n(r.get("servingsPerContainer"))
        a = f"1회 {f(sv)}g 가운데 단백질이 {f(p)}g으로 비율은 {p / sv * 100:.0f}%입니다."
        return a + (f" 제품 하나에 약 {f(ct)}회분이 들어 있습니다." if ct else "")
    if big(r):
        g = float(re.match(r"([\d.]+)", r["capacity"]).group(1)); s = n(r.get("sugar"))
        return f"100g만 덜어 먹으면 단백질 {f(p / g * 100)}g, 열량 {f(k / g * 100)}kcal" + (f", 당류 {f(s / g * 100)}g입니다." if s is not None else "입니다.")
    if fib and carb is not None: return f"탄수화물 {f(carb)}g 가운데 식이섬유가 {f(fib)}g이고, 지방은 {f(fat)}g입니다."
    if v % 2: return f"단백질에서 나오는 열량(1g당 4kcal)은 {f(p * 4)}kcal로 전체 열량의 {p * 4 / k * 100:.0f}%입니다."
    if carb is not None: return f"탄수화물은 {f(carb)}g, 지방은 {f(fat)}g이며 지방에서 나오는 열량은 {f(fat * 9)}kcal입니다."
    return f"지방은 {f(fat)}g으로, 지방에서 나오는 열량(1g당 9kcal)이 {f(fat * 9)}kcal입니다."
def na_point(slug, v):
    r = P[slug]; na = n(r["sodium"]); p = n(r["proteinPerServing"]); u = UNIT[CAT[slug]]
    d = na / 2000 * 100
    if big(r): return f"한 통 전체 나트륨은 {f(na)}mg이며, 단백질 {f(p)}g은 하루 기준치 55g의 {p / 55 * 100:.0f}%입니다."
    if v % 3 == 0: return f"나트륨 {f(na)}mg은 하루 기준치 2,000mg의 {d:.0f}%입니다."
    if v % 3 == 1: return f"{u} 단백질 {f(p)}g은 하루 기준치 55g의 {p / 55 * 100:.0f}%, 나트륨 {f(na)}mg은 기준치의 {d:.0f}%에 해당합니다."
    return f"단백질 1g당 나트륨은 {f(na / p)}mg이고, {u} 전체로는 {f(na)}mg입니다."
def good(slug, v):
    r = P[slug]; c = CAT[slug]; p, k, s, na = (n(r.get(x)) for x in ("proteinPerServing", "calories", "sugar", "sodium")); u = UNIT[c]; o = []
    fl = flav(r) if "(" in r["name"] else (r.get("flavor") or "")
    if big(r): o.append("큰 통을 사서 먹을 만큼 덜어 먹는 분")
    if s is not None and s <= 1 and c != "chicken": o.append([f"당류 {sug(r)}인 {WORD[c]}{josa(WORD[c], '을', '를')} 찾는 분", f"{u} 당류를 1g 이하로 맞추려는 분"][v % 2])
    if c == "soymilk" and fl == "약콩": o.append("약콩으로 만든 두유를 찾는 분")
    if c == "chicken": o.append([f"{fl} 양념으로 닭가슴살을 먹고 싶은 분", f"밋밋한 닭가슴살 대신 {fl if fl.endswith('맛') else fl + ' 맛'}을 고르려는 분"][v % 2] if fl not in ("블랙페퍼", "바질&올리브", "트러플", "하바네로", "새우", "오징어 먹물") else f"{fl} 향을 더한 닭가슴살을 찾는 분")
    if p / k * 100 >= 14: o.append(f"열량 {f(k)}kcal 안에서 단백질 {f(p)}g을 채우려는 분")
    if c == "powder" and r.get("powderType") == "plant": o.append("유청 대신 대두단백 파우더를 고르려는 분")
    if c == "powder" and r.get("powderType") == "egg": o.append("유청 대신 난백단백 파우더를 고르려는 분")
    if r.get("lactoseFree"): o.append("유당을 뺀 요거트를 찾는 분")
    if c in ("shake", "drink", "bar", "snack", "yogurt", "soymilk", "powder") and fl and fl not in ("기본", "플레인", "무맛", "약콩"): o.append(f"{fl} 맛을 찾는 분" if not fl.endswith("맛") else f"{fl}을 찾는 분")
    o += [f"{u} 단백질 {f(p)}g을 기준으로 제품을 비교하는 분", f"{u} 열량을 {f(k)}kcal로 계산해 두려는 분"]
    return list(dict.fromkeys(o))[:2]
def watch(slug, v):
    r = P[slug]; c = CAT[slug]; p, k, s, na, fat = (n(r.get(x)) for x in ("proteinPerServing", "calories", "sugar", "sodium", "fat")); u = UNIT[c]; o = []
    if s is None: o.append("당류는 확인한 표시값이 없어 비워 두었습니다. 구매 전 라벨을 확인하세요.")
    if big(r): o.append(f"표의 수치는 {r['capacity']} 전체 기준이라, 덜어 먹는 양에 맞춰 나눠 봐야 합니다.")
    if na >= 400: o.append(f"나트륨이 {f(na)}mg이라 다른 음식의 간까지 함께 계산하는 편이 좋습니다.")
    if s is not None and s >= 5 and not big(r): o.append(f"당류가 {f(s)}g 들어 있어 무당 제품을 찾는다면 맞지 않습니다.")
    if fat >= 9 and not big(r): o.append(f"지방이 {f(fat)}g으로, 전체 열량의 {fat * 9 / k * 100:.0f}%가 지방에서 나옵니다.")
    if c == "powder" and n(r["servingSizeG"]) >= 38: o.append(f"1회 제공량이 {f(n(r['servingSizeG']))}g입니다. 30g 스쿱 제품과 비교하려면 30g으로 환산한 단백질 {f(p / n(r['servingSizeG']) * 30)}g을 보세요.")
    if na >= 200 and len(o) < 1: o.append(f"나트륨은 {f(na)}mg으로, 하루 기준치 2,000mg의 {na / 20:.0f}%입니다." if v % 3 == 2 else f"나트륨이 단백질 1g당 {f(na / p)}mg({u} {f(na)}mg) 들어 있어 짠 음식을 먹는 날에는 함께 계산하세요.")
    if p < 10 and len(o) < 1: o.append(f"{u} 단백질은 {f(p)}g이라 한 번에 20g을 채우려면 다른 식품이 더 필요합니다.")
    if k >= 160 and c in ("bar", "yogurt") and len(o) < 1: o.append(f"{u} 열량이 {f(k)}kcal라 간식으로 먹을 때는 하루 총열량에 넣어 계산하세요.")
    if not o: o.append({"shake": "표의 수치는 분말만의 값이라 우유나 두유에 타면 열량과 당류가 늘어납니다.", "soymilk": "두유의 단백질은 콩에서 나오므로 대두 알레르기가 있으면 피해야 합니다.", "chicken": f"양념에 따라 나트륨이 크게 달라지므로, 다른 맛을 함께 살 때는 맛별로 확인하세요."}.get(c, f"{u} 단백질이 {f(p)}g이므로 두 번 먹으면 열량도 {f(k * 2)}kcal로 늘어납니다."))
    return o[:2]
KIND = {"drink": "단백질 음료", "bar": "단백질 바", "shake": "파우치형 단백질 쉐이크", "soymilk": "두유", "chicken": "닭가슴살 제품"}
def first(slug, v):
    r = P[slug]; c = CAT[slug]; nm = disp(r); j = josa(nm if not nm.endswith(")") else nm[:-1], "은", "는"); p, k, s = n(r["proteinPerServing"]), n(r["calories"]), n(r.get("sugar")); cap = r["capacity"]; u = UNIT[c]
    kind = KIND.get(c) or (r.get("yogurtType") or "요거트" if c == "yogurt" else {"whey": "유청단백 파우더", "isolate": "분리유청단백 파우더", "blend": "혼합 단백질 파우더", "plant": "분리대두단백 파우더", "egg": "난백단백 파우더", "senior": "시니어용 단백질 파우더"}.get(r.get("powderType"), "단백질 파우더") if c == "powder" else ("단백질 쿠키" if r.get("variant") == "쿠키" else "감자칩"))
    sg = f", 당류 {sug(r)}" if s is not None else ""
    if c == "powder": return f"{nm}{j} 1회 {f(n(r['servingSizeG']))}g에 단백질 {f(p)}g, 열량 {f(k)}kcal{sg}인 {kind}입니다."
    if v % 3 == 0: return f"{nm}{j} {cap} {u}에 단백질 {f(p)}g이 들어 있는 {kind}{'로' if josa(kind,'은','는')=='는' else '으로'}, 열량은 {f(k)}kcal{sg.replace('당류','당류는')}입니다."
    if v % 3 == 1: return f"{nm}{j} {u}({cap}) 기준 단백질 {f(p)}g, 열량 {f(k)}kcal{sg}인 {kind}입니다."
    return f"{nm}{j} {cap} {u}에 단백질 {f(p)}g과 {f(k)}kcal를 담은 {kind}입니다."
out = {}; seen = {}
for slug in P:
    if slug in ED: continue
    key = line(slug)[0]; v = seen.get(key, len(seen) % 3); seen[key] = v + 1
    pts = [comp_point(slug, v), sib_point(slug, v), rank_point(slug, v), na_point(slug, v)]
    if v % 2: pts = [pts[2], pts[0], pts[3], pts[1]]
    c = CAT[slug]
    m = "proteinPer100g" if c in ("yogurt", "chicken") else "proteinPerServing/calories*100"
    out[slug] = {"summary": first(slug, v) + " " + ANGLES[slug], "points": pts, "goodFor": good(slug, v), "watchOut": watch(slug, v), "compareSlugs": compare(slug),
      "sources": [f"{c}ProductsData.json: capacity, proteinPerServing, calories, sugar, fat, sodium, nutritionPerBottle", f"계산: [핵심 지표 순위] metric={m}; 같은 카테고리(과자는 같은 유형)에서 큰 순서; 같은 값은 같은 순위.", "계산: [가까운 대안] 같은 라인 우선, 단백질·열량·당류·나트륨 차이가 작은 순서.", "하루 기준치: 단백질 55g, 나트륨 2,000mg(식품 등의 표시기준)."]}
(ROOT / ".tmp-ed1229-new.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(out))
