# -*- coding: utf-8 -*-
"""
productEditorial.json 속 순위·개수 문장을 지금 제품 데이터로 다시 계산한다.

제품이 늘면 "요거트 80종 중 5번째" 같은 문장이 틀려진다. 문장을 처음 쓴 시점의 데이터
(productEditorial.json을 고친 과거 커밋들)에서 그 문장의 비교군(카테고리 전체 또는 같은 유형)과
지표를 역으로 찾아내고, 같은 비교군·지표로 지금 데이터에서 숫자를 다시 계산해 바꾼다.
과거 데이터로 맞는 비교군을 찾지 못한 문장은 바꾸지 않고 보고서에 남긴다.

사용:  python -X utf8 scripts/editorial/recount.py            # 미리보기(보고서만)
       python -X utf8 scripts/editorial/recount.py --write    # productEditorial.json에 반영
보고서: .tmp-editorial-recount.txt
신제품을 여러 개 등록한 뒤 한 번씩 돌린다.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATS = ("drink", "bar", "shake", "yogurt", "soymilk", "powder", "chicken", "snack")
GROUP_FIELDS = ("variant", "drinkType", "soymilkType", "yogurtType", "powderType", "snackType", "chickenType", "proteinSource")
WRITE = "--write" in sys.argv


def git_show(ref: str, path: str):
    out = subprocess.run(["git", "show", f"{ref}:{path}"], cwd=ROOT, capture_output=True)
    if out.returncode != 0:
        return None
    return json.loads(out.stdout.decode("utf-8"))


def load_version(ref: str | None):
    def read(path):
        if ref is None:
            return json.loads((ROOT / path).read_text(encoding="utf-8"))
        return git_show(ref, path)

    overrides = read("app/data/productOverrideLocal.json") or {}
    data = {}
    for c in CATS:
        rows = read(f"app/data/{c}ProductsData.json") or []
        data[c] = [{**r, **{k: v for k, v in overrides.get(r["slug"], {}).items() if not isinstance(v, (dict, list))}} for r in rows]
    return data


def num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


METRICS = {
    "protein": (lambda p: num(p.get("proteinPerServing")), "desc"),
    "protein100": (lambda p: num(p.get("proteinPer100g")), "desc"),
    "density": (lambda p: (num(p.get("proteinPerServing")) / num(p.get("calories")) * 100) if num(p.get("proteinPerServing")) and num(p.get("calories")) else None, "desc"),
    "calories": (lambda p: num(p.get("calories")), "asc"),
    "sugar": (lambda p: num(p.get("sugar")), "asc"),
    "sodium": (lambda p: num(p.get("sodium")), "asc"),
    "sodiumPerProtein": (lambda p: (num(p.get("sodium")) / num(p.get("proteinPerServing"))) if num(p.get("sodium")) is not None and num(p.get("proteinPerServing")) else None, "asc"),
    "fat": (lambda p: num(p.get("fat")), "asc"),
    "bcaa": (lambda p: num(p.get("bcaa")), "desc"),
    "fiber": (lambda p: num((p.get("nutritionPerBottle") or {}).get("fiberG") if isinstance(p.get("nutritionPerBottle"), dict) else p.get("fiber")), "desc"),
}


def metric_of(sent: str) -> list[str]:
    if "100kcal당" in sent:
        return ["density"]
    if "100g당 단백질" in sent:
        return ["protein100"]
    if re.search(r"단백질 [\d.]+g당 나트륨", sent):
        return ["sodiumPerProtein"]
    if "식이섬유" in sent:
        return ["fiber"]
    if "BCAA" in sent:
        return ["bcaa"]
    if "지방" in sent and "단백질" not in sent:
        return ["fat"]
    if "나트륨" in sent:
        return ["sodium"]
    if "열량" in sent or "kcal는 낮은" in sent:
        return ["calories"]
    if "당류" in sent and "단백질" not in sent:
        return ["sugar"]
    if "단백질" in sent:
        return ["protein", "protein100"]
    return []


def groups(data, cat, product):
    rows = data[cat]
    yield "all", rows
    for f in GROUP_FIELDS:
        val = product.get(f)
        if val not in (None, ""):
            yield f, [r for r in rows if r.get(f) == val]


def stats(rows, slug, metric, order=None):
    fn, default_order = METRICS[metric]
    order = order or default_order
    vals = [(r["slug"], fn(r)) for r in rows]
    vals = [(s, v) for s, v in vals if v is not None]
    mine = dict(vals).get(slug)
    if mine is None:
        return None
    better = sum(1 for _, v in vals if (v > mine + 1e-9 if order == "desc" else v < mine - 1e-9))
    greater = sum(1 for _, v in vals if v > mine + 1e-9)
    ties = sum(1 for _, v in vals if abs(v - mine) < 1e-9) - 1
    return {"n": len(vals), "rank": better + 1, "better": better, "greater": greater, "tie": ties > 0, "value": mine}


# 문장 유형: (정규식, 어떤 수가 무엇인지)
# n = 비교군 수, rank = 순위, cnt = '더 많은/앞서는/넘는' 제품 수
PATTERNS = [
    re.compile(r"(?P<pre>(?:높은|낮은) 순서에서 (?:같은 유형 |[가-힣 ]+? )?)(?P<n>\d+)(?P<mid>종 중 )(?P<rank>\d+)(?P<post>번째)"),
    re.compile(r"(?P<pre>)(?P<n>\d+)(?P<mid>종에서 \S+ 단백질이 더 많은 제품은 )(?P<cnt>\d+)(?P<post>개)"),
    re.compile(r"(?P<pre>비교군 )(?P<n>\d+)(?P<mid>종 중 )(?P<cnt>\d+)(?P<post>개)"),
    re.compile(r"(?P<pre>)(?P<n>\d+)(?P<mid>종 중 단백질 [\d.]+g을 넘는 제품은 )(?P<cnt>\d+)(?P<post>개)"),
    re.compile(r"(?P<pre>)(?P<n>\d+)(?P<mid>종 가운데 )(?P<cnt>\d+)(?P<post>개)"),
    re.compile(r"(?P<pre>)(?P<n>\d+)(?P<mid>종 중 \S+ 단백질이 더 많은 제품은 )(?P<cnt>\d+)(?P<post>개)"),
    re.compile(r"(?P<pre>)(?P<n>\d+)(?P<mid>종 중 (?P<gong>공동 )?)(?P<rank>\d+)(?P<post>(?:번째|위))"),
    re.compile(r"(?P<pre>(?<![\d가-힣])(?:등록된 )?[가-힣]+ 중 (?P<gong>공동 )?)(?P<rank>\d+)(?P<post>(?:번째|위))"),
    re.compile(r"(?P<pre>이보다 많은 제품 )(?P<cnt>\d+)(?P<post>개)"),
]


def sentence_value(sent: str, metric: str):
    if metric in ("protein", "protein100"):
        m = re.search(r"단백질(?:은|이|은 1회|)\s*([\d.]+)g", sent) or (None if "당류" in sent else re.search(r"([\d.]+)g", sent))
    elif metric == "density":
        m = re.search(r"100kcal당 단백질은 ([\d.]+)g", sent)
    elif metric == "calories":
        m = re.search(r"([\d.]+)kcal", sent)
    elif metric == "sugar":
        m = re.search(r"당류(?:는|은)?\s*([\d.]+)g", sent)
    elif metric in ("sodium",):
        m = re.search(r"([\d.]+)mg", sent)
    elif metric == "sodiumPerProtein":
        m = re.search(r"나트륨은 ([\d.]+)mg", sent)
    elif metric == "fiber":
        m = re.search(r"식이섬유 ([\d.]+)g", sent)
    else:
        m = None
    return float(m.group(1)) if m else None


def find_basis(versions, cat, slug, sent, pat, mt):
    """과거 버전 중에서 문장의 숫자(n·rank·cnt)가 맞는 (지표, 비교군)을 찾는다."""
    gd = mt.groupdict()
    # "200mL 이하 음료 중 5위"처럼 조건이 붙은 비교군은 이 도구가 만들 수 없으므로 남겨 둔다.
    if gd.get("n") is None and re.search(r"(이하|이상|미만|표기된|표시된|뺀|빼면|라인|같은) ?\S* ?$", sent[: mt.start()]):
        return None
    # 순서: 문장 단어로 정하고(많/높 → 큰 순서, 적/낮 → 작은 순서), 단어가 없으면 지표 기본값.
    tail = sent[mt.end(): mt.end() + 12]
    if re.search(r"^\S*로 (많|높)|^\S*(많|높)", tail) or "높은 순서" in sent:
        orders = ["desc"]
    elif re.search(r"^\S*로 (적|낮)|^\S*(적|낮)", tail) or "낮은 순서" in sent:
        orders = ["asc"]
    else:
        orders = [None]
    for metric in metric_of(sent):
      for order in orders:
        sv = sentence_value(sent, metric)
        for data in versions:
            prod = next((r for r in data[cat] if r["slug"] == slug), None)
            if not prod:
                continue
            for gname, rows in groups(data, cat, prod):
                # 비교군 수가 문장에 없으면("쉐이크 중 19위") 카테고리 전체로만 본다.
                if gd.get("n") is None and gname != "all":
                    continue
                st = stats(rows, slug, metric, order)
                if not st:
                    continue
                if sv is not None and abs(round(st["value"], 1) - sv) > 0.06 and abs(st["value"] - sv) > 0.06:
                    continue
                ok = True
                if gd.get("n") is not None and int(gd["n"]) != st["n"]:
                    ok = False
                if gd.get("rank") is not None and int(gd["rank"]) != st["rank"]:
                    ok = False
                if gd.get("cnt") is not None:
                    c = int(gd["cnt"])
                    if c not in (st["better"], st["greater"]):
                        ok = False
                if ok:
                    kind = None
                    if gd.get("cnt") is not None:
                        kind = "better" if int(gd["cnt"]) == st["better"] else "greater"
                    return metric, gname, kind, order
    return None


def main():
    refs = subprocess.run(["git", "log", "--format=%h", "--", "app/data/productEditorial.json"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    versions = [load_version(None)] + [load_version(r) for r in refs]
    current = versions[0]
    cat_of = {r["slug"]: c for c in CATS for r in current[c]}
    path = ROOT / "app/data/productEditorial.json"
    raw = path.read_text(encoding="utf-8")
    ed = json.loads(raw)
    changed, unresolved, same = [], [], 0

    def fix_text(slug, text):
        nonlocal same
        cat = cat_of.get(slug)
        if not cat:
            return text
        prod = next(r for r in current[cat] if r["slug"] == slug)
        parts = re.split(r"(?<=[다요]\.)(\s+)", text)
        out = []
        for part in parts:
            sent = part
            # 원문에서 겹치지 않는 매치를 모두 모은다(앞 패턴 우선).
            found = []
            for pat in PATTERNS:
                for mt in pat.finditer(sent):
                    if any(not (mt.end() <= a or mt.start() >= b) for a, b, _ in found):
                        continue
                    found.append((mt.start(), mt.end(), mt))
            if not found:
                out.append(sent)
                continue
            pieces, cursor, unresolved_here, logs = [], 0, False, []
            for start, end, mt in sorted(found, key=lambda x: x[0]):
                pieces.append(sent[cursor:start])
                cursor = end
                basis = find_basis(versions, cat, slug, sent, None, mt)
                if not basis:
                    unresolved_here = True
                    pieces.append(mt.group(0))
                    continue
                metric, gname, kind, order = basis
                rows = dict(groups(current, cat, prod)).get(gname)
                st = stats(rows, slug, metric, order) if rows else None
                if not st:
                    unresolved_here = True
                    pieces.append(mt.group(0))
                    continue
                gd = mt.groupdict()
                has_rank = gd.get("rank") is not None
                rep = gd.get("pre") or ""
                mid = gd.get("mid") or ""
                if has_rank:
                    # '공동'은 지금 같은 값 제품이 있을 때만 순위 바로 앞에 둔다.
                    rep = rep.replace("공동 ", "")
                    mid = mid.replace("공동 ", "")
                if gd.get("n") is not None:
                    rep += str(st["n"])
                rep += mid
                if has_rank:
                    rep += ("공동 " if st["tie"] else "") + str(st["rank"])
                if gd.get("cnt") is not None:
                    rep += str(st[kind])
                rep += gd.get("post") or ""
                pieces.append(rep)
                logs.append(f"{metric}/{gname} n={st['n']} rank={st['rank']} better={st['better']}")
            pieces.append(sent[cursor:])
            new = "".join(pieces)
            if unresolved_here:
                # 일부만 바꾸면 문장 안에서 숫자가 어긋나므로 문장을 통째로 둔다.
                unresolved.append(f"{slug} | {sent}")
                new = sent
            if new != sent:
                changed.append(f"{slug} | {sent} -> {new} | {'; '.join(logs)}")
            else:
                same += 1
            out.append(new)
        return "".join(out)

    for slug, v in ed.items():
        v["summary"] = fix_text(slug, v["summary"])
        for k in ("points", "goodFor", "watchOut"):
            v[k] = [fix_text(slug, t) for t in v.get(k, [])]

    report = [f"바뀜 {len(changed)} · 그대로 맞음 {same} · 근거 못 찾음 {len(unresolved)}", "", "## 바뀜", *changed, "", "## 근거 못 찾음(그대로 둠)", *unresolved]
    (ROOT / ".tmp-editorial-recount.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    print(report[0])
    if WRITE:
        nl = "\r\n" if "\r\n" in raw else "\n"
        out = json.dumps(ed, ensure_ascii=False, indent=2) + "\n"
        if nl == "\r\n":
            out = out.replace("\n", "\r\n")
        path.write_text(out, encoding="utf-8", newline="")
        print("written", path)


if __name__ == "__main__":
    main()
