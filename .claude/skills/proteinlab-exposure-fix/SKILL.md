---
name: proteinlab-exposure-fix
description: 프로틴랩 노출 하락 페이지 회복. 주간 점검에서 네이버 순위·클릭, 네이버 AI 브리핑 인용, 빙 순위가 떨어진 검색어가 나왔을 때, Scott이 "노출 떨어진 거 고쳐", "유입 회복"이라고 할 때 사용한다. 떨어진 검색어→출처 페이지를 찾고, 라이브 HTML로 원인을 확인한 뒤 첫 답·수치 문장을 고치고 배포, 1주 뒤 같은 방법으로 다시 잰다.
---

# 노출 하락 페이지 회복

순서: **찾기 → 원인 확인 → 고치기 → 배포 → 기록 → 1주 뒤 재측정**. 한 번에 페이지 1~3개만 고친다(효과를 구분하려고).
분석만 길게 하지 않는다. 원인이 보이면 그날 고칠 안까지 만든다. 단, 사이트 변경 제한 기간(지금은 1/19까지)에는 측정·원인 확인·수정안 작성까지만 하고, 수정과 배포는 Scott 승인을 받은 뒤에 한다.

## 1. 떨어진 검색어 찾기 (이미 잰 값을 먼저 쓴다)
| 무엇 | 기록 | 다시 재는 법 |
|---|---|---|
| 네이버 순위 | `docs/naver-rank-log.csv` | `python -X utf8 scripts/naver/rank.py [검색어...]` (`--dry-run`은 기록 없이) |
| 네이버 AI 브리핑 인용 | `docs/ai-citation-log.csv` (`cites_proteinlab`, `our_pages`) | `node scripts/browser/chrome-repl.mjs --profile work-nologin --timeout 580000 --file scripts/naver/ai-briefing-check.js` |
| 빙 순위 | `docs/bing-rank-log.csv` | `node scripts/browser/chrome-repl.mjs --profile work-nologin --file scripts/bing/rank.repl.js` (`BING_Q="a\|b"`로 일부만) |
| 네이버 페이지·검색어별 노출·클릭(30일) | 서치어드바이저 | Aside 전용: `aside repl "$(cat scripts/naver/url-query-30d.aside.js)"` (Git Bash) |

- 같은 검색어의 직전 측정과 비교해 **빠진 것**(인용 1→0, 순위 하락·미노출, 클릭 감소)만 고른다. 비교 기준은 역대 고점이다.
- 측정 오류부터 거른다: 빙 `broken`, 네이버 '확인 실패', AI 브리핑 자체가 안 뜬 날(`ai_briefing=0`)은 하락으로 치지 않는다.
- 우선순위: 쿠팡 클릭이 나는 페이지 > 네이버 클릭이 큰 검색어 > 나머지. 클릭 0인 검색어는 뒤로.

## 2. 출처 페이지와 원인 확인
1. 검색어 → 우리 페이지: 예전 `our_pages`·순위 로그의 `url`, 없으면 `docs/blog-page-map.md`·서치어드바이저 URL 목록.
2. 라이브 HTML을 본다(추측 금지, CLAUDE.md 원칙 2):
   `curl -s -A "Mozilla/5.0" https://proteinlab.kr<경로> -o page.html` → `<title>`, meta description, `<h1>`, 첫 문단, 표, robots·canonical.
   한글 경로는 Python `urllib.parse.quote`로 부른다.
3. 이번에 우리 대신 인용·노출된 출처(`other_sources`, 검색 결과 상위)를 1~2개 열어 무엇이 다른지 본다.
4. 원인 후보(이 순서로 확인):
   - 페이지가 200이 아니거나 noindex·canonical이 다른 곳 → 바로 고친다(급한 일).
   - 최근 커밋이 첫 문단·제목을 바꿨다(`git log -p --since=2.weeks -- <파일>`).
   - 첫 답이 검색어 질문에 바로 답하지 않는다(일반론, 수치 없음).
   - 수치가 오래됐거나 제품 수가 데이터와 다르다.
   - 다른 출처가 더 구체적이다(순위표·제품명·g 수치).

## 3. 고치기 (콘텐츠·SEO 수정은 바로 해도 됨, 화면 디자인은 시안 승인)
- 첫 문단은 검색어에 1~2문장으로 바로 답하고, 데이터에서 계산한 수치(단백질 범위, 당류, kcal, 제품 수, 1위 제품명)를 넣는다. 예: 12/5 쉐이크 TOP7 요약(c9903546).
- 수치는 `app/data/*ProductsData.json`에서 계산한다. 지어내지 않는다. 근거 없는 효능·순위·"최저가" 문구 금지.
- `<title>`·description은 검색어 단어를 앞에 둔다. 이미 클릭률이 좋은 페이지(8% 이상)는 제목을 건드리지 않는다.
- 구매 버튼·쿠팡 링크는 빼지 않는다. 새 페이지는 만들지 않는다(11/14 전략).
- 비교 가이드는 `app/guides/product-selection-comparison/*Content.ts`, 비교 랜딩은 `compareLandings.ts`·`compareLandingsGenerated.ts` 두 곳을 확인한다.
- 레이아웃·카드·색처럼 화면이 바뀌는 수정은 미리보기를 보여주고 승인받는다.

## 4. 배포·검증
CLAUDE.md '배포' 절차대로: `npx tsc --noEmit -p .` → `npx eslint <파일>` → `rm -rf .open-next` → `npm run deploy`(백그라운드) → 라이브 curl로 바뀐 문장 확인 → `git fetch origin master` → 파일 지정 커밋 → push → CI 재배포 뒤 `window.dataLayer` 확인.
외부로 URL을 제출(IndexNow 등)하지 않는다. 네이버 수집 요청은 `docs/naver-crawl-queue.md` 맨 위에 넣으면 다음 날 자동 작업이 낸다(이 파일은 다른 세션이 고치는 중일 수 있으니 줄만 추가).

## 5. 기록
- `docs/operating-plan.md` 백로그·이번 주 계획 해당 줄에 "무엇을 고침(커밋) → 재측정 날짜".
- 운영실 `ops/log` 한 줄, `ops/status` 해당 항목, `ops/plan`에 "M/D 재측정: <검색어들>" 한 줄. **예약 작업을 새로 만들지 않는다**(메모리 feedback_no_extra_schedules).

## 6. 1주 뒤 재측정
- 1번과 같은 스크립트·같은 검색어로 다시 잰다(Scott이 주간 점검을 시키면 그때 같이 한다).
- 판정: 회복(인용·순위 되돌아옴) / 그대로 / 더 떨어짐. 네이버 반영이 늦을 수 있어 그대로면 1주 더 보고, 2주 그대로면 다른 원인 후보로 넘어간다.
- 결과는 `docs/weekly/<토요일>.md`의 "지난주 고친 것의 효과"에 적는다.

## 보고
표: 검색어 | 이전 → 지금 | 출처 페이지 | 확인한 원인 | 고친 것(커밋) | 재측정일. 측정 오류로 거른 것은 따로 한 줄.
