// 페이지 원고. 수치는 모두 제품 데이터에서 계산해 넣는다(손으로 적지 않는다).
import { get, products as P } from "./data.mjs";
import { faq, picks, ratio, table, versus } from "./html.mjs";

const r1 = (n) => Number(n.toFixed(1));
const desc = (key) => (a, b) => key(b) - key(a) || a.kcal - b.kcal;
const range = (list, key) => {
  const v = list.map(key);
  const lo = r1(Math.min(...v)), hi = r1(Math.max(...v));
  return lo === hi ? `${lo}` : `${lo}~${hi}`;
};
const own = (cat, re) => P[cat].filter((p) => re.test(p.brand));
/** 원고의 주장이 데이터와 어긋나면 빌드를 멈춘다. */
const must = (ok, what) => { if (!ok) throw new Error(`원고와 데이터가 다름: ${what}`); };

function newyorkWhey() {
  const all = own("powder", /뉴욕웨이/).sort(desc(ratio));
  const [wpi, light, allage, wpc, alpha, gold, monster, sports] = ["wpi-choco-2000", "light-2000", "allage-grain-2000", "wpc-choco-2000", "alpha-grain-3000", "gold-grain-3000", "monster-2000", "sports-grain-3000"].map((s) => get(`newyorkwhey-${s}`));
  must(all[0] === wpi && all.at(-1) === sports && all.length === 8, "뉴욕웨이 순서");
  must(/MPI/.test(wpi.source) && /ISP/.test(wpi.source), "뉴욕웨이 WPI 원료");
  return {
    slug: "newyork-whey-types", cover: "newyorkwhey-wpi-choco-2000", cat: "powder", crumb: "파우더",
    title: "뉴욕웨이 종류 8가지 차이, 단백질 비율로 정리",
    desc: `뉴욕웨이 8종을 가루 100g당 단백질로 다시 계산했습니다. WPI ${r1(ratio(wpi))}%, 라이트 ${r1(ratio(light))}%, 스포츠 ${r1(ratio(sports))}%.`,
    h1: "뉴욕웨이, 이름 말고 단백질 비율로 고르기",
    answer: `단백질만 채우려면 <b>WPI</b>(가루의 ${r1(ratio(wpi))}%가 단백질), 무난하게 시작하려면 <b>라이트</b>(${r1(ratio(light))}%)입니다. <b>스포츠</b>(${r1(ratio(sports))}%)와 <b>몬스터</b>(${r1(ratio(monster))}%)는 절반 넘게 단백질이 아니라서 용도가 다릅니다.`,
    body: `<h2>8종을 같은 기준으로 놓으면</h2>
<p>1회 단백질만 보면 몬스터 ${monster.protein}g이 가장 높아 보입니다. 하지만 몬스터의 1회량은 ${monster.serving}g이고 WPI는 ${wpi.serving}g입니다. 그래서 가루에서 단백질이 차지하는 비율로 바꿔 비교했습니다.</p>
${table(all, ["ratio", "protein", "serving", "kcal"], "가루에서 단백질이 차지하는 비율이 높은 순서(1회 단백질 ÷ 1회량)")}
<h2>어떤 사람이 무엇을 고르면 될까</h2>
${picks([
  [wpi, "단백질만 늘리고 싶을 때", `${wpi.kcal}kcal에 단백질 ${wpi.protein}g, 당류와 지방은 0g입니다. 8종 가운데 단백질 비율이 가장 높습니다.`],
  [light, "처음 사 볼 때", `1회 ${light.kcal}kcal, 단백질 ${light.protein}g입니다. WPI보다 비율은 낮지만 탄수화물이 많은 제품은 아닙니다.`],
  [allage, "한 번에 넉넉히 먹을 때", `1회량이 ${allage.serving}g으로 조금 많고 단백질은 ${allage.protein}g입니다. 원료에 산양유 단백이 들어갑니다.`],
])}
<h2>골드와 알파는 거의 같습니다</h2>
<p>단백질 비율은 골드 ${r1(ratio(gold))}%, 알파 ${r1(ratio(alpha))}%입니다. 원료 목록도 같습니다. 골드의 단백질이 ${gold.protein}g으로 ${gold.protein - alpha.protein}g 많은 것은 1회량이 ${gold.serving}g으로 ${gold.serving - alpha.serving}g 많기 때문입니다. 둘 사이에서 고민한다면 성분보다 그날 가격을 보세요.</p>
<h2>WPI라고 WPI만 들어 있지는 않습니다</h2>
<p>뉴욕웨이 WPI의 단백질 원료는 분리유청단백(WPI), 분리우유단백(MPI), 분리대두단백(ISP) 세 가지입니다. 우유를 마시면 속이 불편하거나 대두를 피해야 한다면 이름만 보지 말고 원재료 표시를 확인해야 합니다.</p>
${faq([
  ["몬스터는 언제 먹나요?", `1회에 ${monster.kcal.toLocaleString("ko-KR")}kcal, 당류 ${monster.sugar}g입니다. 체중을 늘리려고 열량까지 더할 때 쓰는 제품입니다. 체중을 줄이는 중이라면 맞지 않습니다.`],
  ["WPC와 WPI 중 무엇이 낫나요?", `뉴욕웨이 안에서는 WPC ${r1(ratio(wpc))}%, WPI ${r1(ratio(wpi))}%로 약 ${Math.round(ratio(wpi) - ratio(wpc))}%포인트 차이입니다. 당류는 WPC가 ${wpc.sugar}g, WPI가 ${wpi.sugar}g입니다.`],
])}`,
  };
}

function dymatize() {
  const iso = own("powder", /다이마타이즈/).filter((p) => /ISO/.test(p.name)).sort(desc(ratio));
  const elite = own("powder", /다이마타이즈/).filter((p) => /엘리트/.test(p.name)).sort(desc(ratio));
  must([...iso, ...elite].every((p) => p.protein === 25), "다이마타이즈 단백질 25g");
  const fruity = get("dymatize-iso100-fruitypebbles-610"), eliteChoco = get("dymatize-elite-whey-richchoco-2300"), isoChoco = get("dymatize-iso100-gourmetchoco-2300");
  return {
    slug: "iso100-vs-elite-whey", cover: "dymatize-iso100-gourmetchoco-2300", cat: "powder", crumb: "파우더",
    title: "ISO100 엘리트 웨이 차이: 단백질은 같고 이것이 다릅니다",
    desc: `다이마타이즈 ISO 100과 엘리트 웨이는 1회 단백질이 25g으로 같습니다. 열량은 ${range(iso, (p) => p.kcal)}kcal와 ${range(elite, (p) => p.kcal)}kcal, 원료가 다릅니다.`,
    h1: "ISO 100과 엘리트 웨이, 무엇이 다를까",
    answer: `한 스쿱의 단백질은 <b>둘 다 25g</b>입니다. ISO 100은 분리유청으로만 만들어 지방과 당류가 적고, 엘리트 웨이는 농축유청이 들어가 조금 더 무겁습니다. <b>우유에 민감하거나 열량을 줄이는 중이면 ISO 100</b>, 그렇지 않으면 엘리트로도 단백질 양은 똑같습니다.`,
    body: `<h2>한 스쿱 기준 비교</h2>
${versus("ISO 100", "엘리트 웨이", [
  ["단백질", "25g", "25g"],
  ["1회량", `${range(iso, (p) => p.serving)}g`, `${range(elite, (p) => p.serving)}g`],
  ["열량", `${range(iso, (p) => p.kcal)}kcal`, `${range(elite, (p) => p.kcal)}kcal`],
  ["지방", `${range(iso, (p) => p.fat)}g`, `${range(elite, (p) => p.fat)}g`],
  ["당류", `${range(iso, (p) => p.sugar)}g`, `${range(elite, (p) => p.sugar)}g`],
  ["단백질 비율", `${range(iso, ratio)}%`, `${range(elite, ratio)}%`],
  ["단백질 원료", "가수분해 분리유청, 분리유청", "농축유청, 분리유청, 가수분해유청"],
])}
<p>하루 한 스쿱이면 열량 차이는 많아야 30kcal입니다. 이 차이만으로 체중이 달라지기를 기대하기는 어렵습니다. 선택을 가르는 것은 숫자보다 원료입니다.</p>
<h2>농축유청이 문제가 되는 경우</h2>
<p>농축유청단백(WPC)은 분리유청단백(WPI)보다 유당이 더 남아 있는 원료입니다. 우유를 마시고 배가 불편했던 적이 있다면 WPC가 없는 ISO 100이 먼저입니다. 다만 ISO 100도 우유에서 나온 원료라, 우유 단백질 알레르기가 있으면 둘 다 피해야 합니다.</p>
<h2>맛에 따라 달라지는 값</h2>
${table([...iso, ...elite], ["protein", "serving", "kcal", "sodium"], "ISO 100과 엘리트 웨이의 맛별 표시값")}
<p>같은 ISO 100이라도 맛에 따라 1회량이 ${range(iso, (p) => p.serving)}g, 나트륨이 ${range(iso, (p) => p.sodium)}mg으로 다릅니다. 초콜릿 계열이 과일·바닐라 계열보다 나트륨이 높은 편입니다.</p>
<h2>고른다면</h2>
${picks([
  [isoChoco, "유당이 걱정될 때", `ISO 100 가운데 대용량(${isoChoco.capacity})입니다. ${isoChoco.kcal}kcal, 지방 ${isoChoco.fat}g.`],
  [fruity, "맛을 먼저 시험할 때", `${fruity.capacity} 작은 통입니다. 단백질 비율은 ${r1(ratio(fruity))}%로 ISO 100 가운데 가장 높습니다.`],
  [eliteChoco, "우유가 괜찮을 때", `${eliteChoco.kcal}kcal, 지방 ${eliteChoco.fat}g입니다. 단백질은 ISO 100과 같은 25g입니다.`],
])}`,
  };
}

function selexHymune() {
  const s = own("drink", /^셀렉스$/), h = own("drink", /^하이뮨$/);
  const sBase = get("sellex-protein-original-190"), hBase = get("hymune-protein-balance-190");
  const sFree = get("sellex-protein-lactosefree-original-190"), hPlant = get("hymune-balance-active-plant-protein-250");
  const sPro = get("sellex-profit-milk-vanilla-250"), hZero = get("hymune-balance-active-night-tiramisu-zero-250");
  must(sBase.sugar > 10 && hBase.sugar > 10, "오리지널 당류");
  must(sPro.sugar === 0 && hZero.sugar === 0, "당류 0g 제품");
  return {
    slug: "selex-vs-hymune", cover: "sellex-protein-original-190", cat: "drink", crumb: "단백질 음료",
    title: "셀렉스 하이뮨 비교: 브랜드보다 제품 줄을 먼저 보세요",
    desc: `셀렉스 음료 ${s.length}종과 하이뮨 음료 ${h.length}종의 단백질·당류를 비교했습니다. 같은 브랜드 안에서도 당류가 0g부터 14g까지 다릅니다.`,
    h1: "셀렉스와 하이뮨, 어느 쪽이 나을까",
    answer: `190mL 오리지널끼리는 단백질이 <b>셀렉스 ${sBase.protein}g, 하이뮨 ${hBase.protein}g</b>입니다. 그런데 당류도 ${sBase.sugar}g과 ${hBase.sugar}g으로 적지 않습니다. 당류가 신경 쓰인다면 브랜드보다 <b>당류 0g인 제품 줄</b>을 고르는 편이 차이가 훨씬 큽니다.`,
    body: `<h2>가장 많이 비교하는 190mL 오리지널</h2>
${versus("셀렉스 오리지널", "하이뮨 오리지널", [
  ["단백질", `${sBase.protein}g`, `${hBase.protein}g`],
  ["열량", `${sBase.kcal}kcal`, `${hBase.kcal}kcal`],
  ["당류", `${sBase.sugar}g`, `${hBase.sugar}g`],
  ["지방", `${sBase.fat}g`, `${hBase.fat}g`],
  ["나트륨", `${sBase.sodium}mg`, `${hBase.sodium}mg`],
])}
<p>셀렉스가 단백질은 ${sBase.protein - hBase.protein}g 많고, 하이뮨은 열량이 ${sBase.kcal - hBase.kcal}kcal 적습니다. 하루 한 팩으로 갈리는 차이는 이 정도입니다.</p>
<h2>같은 브랜드 안의 차이가 더 큽니다</h2>
<p>셀렉스의 '프로핏'과 하이뮨의 '밸런스 액티브'는 운동하는 사람을 겨냥한 줄입니다. 250mL 한 팩에 단백질이 20g 이상이고, 당류 0g인 맛이 여럿 있습니다. 하이뮨 액티브는 맛마다 당류가 ${range(h.filter((p) => /액티브/.test(p.name)), (p) => p.sugar)}g으로 달라서 맛 이름까지 확인해야 합니다.</p>
${picks([
  [sPro, "단백질을 먼저 볼 때", `한 팩에 단백질 ${sPro.protein}g, ${sPro.kcal}kcal, 당류 0g입니다.`],
  [hZero, "가볍게 마실 때", `단백질 ${hZero.protein}g에 ${hZero.kcal}kcal입니다. 당류는 0g입니다.`],
  [sFree, "우유가 불편할 때", `유당을 없앤 190mL 제품입니다. 단백질 ${sFree.protein}g, 당류 ${sFree.sugar}g.`],
  [hPlant, "우유 단백질을 피할 때", `식물성 단백질로 만들었습니다. 단백질 ${hPlant.protein}g, ${hPlant.kcal}kcal.`],
])}
<h2>두 브랜드의 음료 전체</h2>
${table([...s, ...h].sort(desc((p) => p.protein)), ["protein", "sugar", "kcal"], `셀렉스 ${s.length}종과 하이뮨 ${h.length}종, 단백질이 많은 순서`)}
${faq([
  ["부모님께는 어느 쪽이 좋나요?", "평소 식사량이 줄어 열량도 함께 필요하면 190mL 일반 제품이, 혈당 때문에 당류를 줄이는 중이면 당류 0g 제품이 맞습니다. 신장 질환으로 단백질을 제한하고 있다면 어느 쪽이든 먼저 담당 의사와 상의하세요."],
  ["둘을 섞어 마셔도 되나요?", "성분이 부딪히는 제품은 아닙니다. 다만 하루에 먹는 단백질 합계를 함께 계산하세요."],
])}`,
  };
}

function zeroSugar() {
  const all = P.drink.filter((p) => p.sugar === 0 && p.protein >= 20).sort(desc((p) => p.protein));
  const top = [];
  for (const p of all) if (top.filter((x) => x.brand === p.brand).length < 2) top.push(p);
  const total = P.drink.length;
  const max = get("labnosh-protein-max-choco-400"), light = get("hymune-balance-active-night-tiramisu-zero-250"), water = all.reduce((a, p) => (p.sodium < a.sodium && p.buy ? p : a), max);
  must(all[0].protein === max.protein, "당류 0g 1위");
  must(/워터/.test(water.name) && all.every((p) => p.sodium >= water.sodium), "나트륨 최저");
  return {
    slug: "zero-sugar-protein-drink", cover: "labnosh-protein-max-choco-400", cat: "drink", crumb: "단백질 음료",
    title: `당류 0g 단백질 음료 ${all.length}종, 단백질 많은 순서`,
    desc: `단백질 음료 ${total}종 가운데 당류 0g이면서 단백질이 20g 이상인 ${all.length}종을 골랐습니다. 가장 많은 제품은 ${max.protein}g입니다.`,
    h1: "당류 0g인데 단백질은 20g 이상인 음료",
    answer: `조사한 단백질 음료 ${total}종 가운데 <b>${all.length}종</b>이 당류 0g에 단백질 20g 이상입니다. 단백질이 가장 많은 것은 <b>랩노쉬 맥스</b>로 한 병에 ${max.protein}g입니다. 나트륨은 병 크기와 상관없이 제품마다 크게 다르므로 함께 봐야 합니다.`,
    body: `<h2>상황별로 하나씩만 고르면</h2>
${picks([
  [max, "한 병으로 많이", `400mL에 단백질 ${max.protein}g, ${max.kcal}kcal입니다. 한 번에 다 마시기 많으면 나눠 마셔도 됩니다.`],
  [light, "작은 팩으로", `${light.capacity} 한 팩에 단백질 ${light.protein}g, ${light.kcal}kcal입니다.`],
  [water, "나트륨까지 줄일 때", `우유 맛이 아닌 워터형입니다. 단백질 ${water.protein}g, ${water.kcal}kcal이고 나트륨은 ${water.sodium}mg으로 ${all.length}종 가운데 가장 적습니다.`],
])}
<h2>단백질이 많은 순서</h2>
${table(top.slice(0, 16), ["protein", "kcal", "sodium"], "당류 0g, 단백질 20g 이상. 한 브랜드에서 두 가지 맛까지만 실었습니다")}
<h2>0g이라고 적혀 있어도 단맛은 납니다</h2>
<p>당류를 뺀 자리는 보통 수크랄로스, 아세설팜칼륨, 알룰로스 같은 감미료가 채웁니다. 감미료 맛이 싫거나 당알코올을 먹으면 배가 불편한 사람은 원재료명까지 읽어 보세요. 우리나라 표시 기준에서는 식품 100mL당 당류가 0.5g보다 적으면 '무당'으로 적을 수 있어서, 0g이 완전히 없다는 뜻은 아닐 수 있습니다.</p>
<h2>나트륨은 왜 볼까</h2>
<p>위 ${all.length}종의 나트륨은 한 병에 ${range(all, (p) => p.sodium)}mg입니다. 하루 기준치 2,000mg과 견주면 많은 제품은 한 병에 ${Math.round(Math.max(...all.map((p) => p.sodium)) / 20)}%를 차지합니다. 매일 마실 생각이면 이 칸까지 보고 고르는 편이 낫습니다.</p>`,
  };
}

function proteinBar() {
  const all = [...P.bar].sort(desc((p) => p.protein));
  const top = [];
  for (const p of all) if (top.filter((x) => x.brand === p.brand).length < 3) top.push(p);
  const high = all.filter((p) => p.protein >= 20);
  const first = all[0], quest = get("quest-nutrition-protein-bar-smores-60"), kirk = get("kirkland-proteinbar-choco-brownie"), benof = get("benof-softbar-peanutbutter");
  const median = [...all].sort((a, b) => a.protein - b.protein)[all.length >> 1].protein;
  must(first.brand === "닥터유" && quest.protein === 21, "바 순위");
  return {
    slug: "high-protein-bar", cover: "quest-nutrition-protein-bar-smores-60", cat: "bar", crumb: "단백질바",
    title: `단백질바 단백질 함량 순위, 20g 이상은 ${high.length}개`,
    desc: `단백질바 ${all.length}종의 단백질 중간값은 ${median}g입니다. 20g 이상인 ${high.length}종의 열량·당류를 비교했습니다.`,
    h1: "단백질바, 정말 단백질이 많은 것만 추리면",
    answer: `단백질바 ${all.length}종의 한가운데 값은 <b>${median}g</b>이고, 20g 이상은 <b>${high.length}종</b>뿐입니다. 가장 많은 것은 닥터유 프로(${first.protein}g)지만 열량도 ${first.kcal}kcal로 밥 한 공기에 가깝습니다. <b>열량까지 보면 60g에 21g이 든 퀘스트와 커클랜드</b>가 앞섭니다.`,
    body: `<h2>단백질 1g을 얻는 데 드는 열량</h2>
<p>단백질바는 간식입니다. 단백질이 많아도 초콜릿과 견과류로 열량이 함께 올라가면 간식의 역할을 넘어섭니다. 닥터유 프로는 단백질 1g에 ${r1(first.kcal / first.protein)}kcal, 퀘스트 스모어는 ${r1(quest.kcal / quest.protein)}kcal가 듭니다.</p>
${picks([
  [quest, "열량 대비 단백질", `${quest.kcal}kcal에 단백질 ${quest.protein}g, 당류 ${quest.sugar}g입니다.`],
  [kirk, "비슷한 성분, 다른 선택지", `${kirk.kcal}kcal에 단백질 ${kirk.protein}g, 당류 ${kirk.sugar}g. 표시값이 퀘스트와 거의 같습니다.`],
  [benof, "국내 제품", `단백질 ${benof.protein}g에 ${benof.kcal}kcal로, 단백질 1g당 ${r1(benof.kcal / benof.protein)}kcal입니다. 지방도 ${benof.fat}g으로 적습니다.`],
  [first, "끼니를 건너뛸 때", `${first.capacity}에 단백질 ${first.protein}g, ${first.kcal}kcal입니다. 간식보다 식사 대신으로 보는 편이 맞습니다.`],
])}
<h2>단백질 많은 순서</h2>
${table(top.slice(0, 16), ["protein", "kcal", "sugar"], "한 브랜드에서 세 가지 맛까지만 실었습니다")}
<h2>당류 1g인데 왜 달까</h2>
<p>수입 바는 당류 대신 에리스리톨 같은 당알코올이나 감미료, 식이섬유로 단맛과 식감을 만듭니다. 처음 먹는 날 두 개를 연달아 먹으면 배에 가스가 찰 수 있으니 하나로 먼저 시험해 보세요.</p>
${faq([
  ["단백질바로 식사를 대신해도 되나요?", "급할 때 한 번은 괜찮지만 채소와 식이섬유, 비타민이 부족합니다. 우유나 두유, 과일을 곁들이면 낫습니다."],
  ["운동 전과 뒤 중 언제가 좋나요?", "바는 씹어 먹는 고체라 운동 직전에는 속이 더부룩할 수 있습니다. 운동 1~2시간 전이나 끝난 뒤가 무난합니다."],
])}`,
  };
}

function soymilk() {
  const all = [...P.soymilk].sort(desc((p) => p.protein));
  const top = all.filter((p) => p.protein >= 12);
  const yonsei = get("yonsei-protein-pro-plain-240"), erom = get("erom-protein-pro-plain-240"), grain = get("graintab-unsweetened-protein-190"), maeil = get("maeil-soymilk-protein-plain-190"), vb = get("vegemil-protein-blackbean-190"), vp = get("vegemil-protein-plain-190");
  must(all[0].protein === 24 && all[1].protein === 24, "두유 1·2위");
  must(top.every((p) => p.kcal >= grain.kcal), "그레인랩 최저 열량");
  return {
    slug: "high-protein-soymilk", cover: "yonsei-protein-pro-plain-240", cat: "soymilk", crumb: "두유",
    title: "고단백 두유 순위: 한 팩에 12g 이상만",
    desc: `두유 ${all.length}종 가운데 한 팩에 단백질이 12g 이상인 ${top.length}종입니다. 연세두유 프로와 이롬 프로가 24g으로 가장 많습니다.`,
    h1: "두유로 단백질을 채우려면 몇 g짜리를 사야 할까",
    answer: `한 팩에 <b>24g</b>이 든 두유가 두 가지 있습니다. 연세두유 고단백 프로와 이롬 고단백 프로입니다. 매일 가볍게 마실 거라면 190mL에 <b>12g</b>이면서 당류가 적은 제품이면 충분합니다.`,
    body: `<h2>24g 두유 두 가지를 비교하면</h2>
${versus("연세두유 프로", "이롬 프로", [
  ["단백질", `${yonsei.protein}g`, `${erom.protein}g`],
  ["열량", `${yonsei.kcal}kcal`, `${erom.kcal}kcal`],
  ["당류", `${yonsei.sugar}g`, `${erom.sugar}g`],
  ["지방", `${yonsei.fat}g`, `${erom.fat}g`],
  ["나트륨", `${yonsei.sodium}mg`, `${erom.sodium}mg`],
])}
<p>단백질과 용량이 같습니다. 당류는 이롬이 적고, 나트륨은 연세두유가 ${erom.sodium - yonsei.sodium}mg 적습니다. 혈압 때문에 짠 음식을 줄이는 중이라면 연세두유 쪽입니다.</p>
<h2>'고단백'이라고 다 같지는 않습니다</h2>
<p>같은 베지밀 고단백두유라도 플레인은 당류가 ${vp.sugar}g, 검은콩은 ${vb.sugar}g입니다. 열량도 ${vp.kcal}kcal와 ${vb.kcal}kcal로 벌어집니다. 검은콩이라는 이름만 보고 고르면 당류를 더 마실 수 있습니다.</p>
${table(top, ["protein", "sugar", "kcal", "sodium"], `한 팩 단백질 12g 이상 ${top.length}종`)}
<h2>이렇게 고르세요</h2>
${picks([
  [yonsei, "한 팩으로 많이", `${yonsei.capacity}에 단백질 ${yonsei.protein}g. 닭가슴살 100g에 가까운 양을 마셔서 채웁니다.`],
  [grain, "가장 가볍게", `설탕을 넣지 않은 제품으로 ${grain.kcal}kcal, 당류 ${grain.sugar}g입니다. 표에 있는 제품 가운데 열량이 가장 낮습니다.`],
  [maeil, "무난하게 매일", `190mL에 단백질 ${maeil.protein}g, 당류 ${maeil.sugar}g입니다.`],
])}
${faq([
  ["우유와 두유 중 단백질은 어느 쪽이 많나요?", "일반 우유는 200mL에 단백질이 6g 안팎입니다. 고단백이 아닌 두유도 대체로 비슷한 수준이고, 이 글의 고단백 두유는 그 두 배 안팎이거나 더 많습니다."],
  ["운동하는 사람도 두유로 충분한가요?", "대두 단백질은 필수아미노산이 고루 든 식물성 단백질입니다. 하루 전체 단백질 양을 채운다면 두유를 써도 됩니다."],
])}`,
  };
}

function greek() {
  const singles = P.yogurt.filter((p) => /^\d+(\.\d+)?g$/.test(p.capacity) && parseFloat(p.capacity) <= 150 && p.per100 >= 8 && p.buy);
  const list = singles.sort(desc((p) => p.per100)).slice(0, 14);
  const pro22 = get("greekday-nofat-pro22-100"), farm = get("ganghun-farm-signature-greek-100"), yo = get("yopro-plain-150"), plain = get("yozm-plain-greek-100");
  must(list[0] === pro22 && pro22.fat === 0, "그릭 1위");
  must(farm.fat * 9 > farm.kcal / 2, "강훈목장 지방 열량");
  return {
    slug: "greek-yogurt-protein", cover: "greekday-nofat-pro22-100", cat: "yogurt", crumb: "요거트",
    title: "그릭요거트 단백질 비교: 꾸덕할수록 많은 건 아닙니다",
    desc: `떠먹는 요거트를 100g당 단백질로 비교했습니다. 그릭데이 무지방 프로가 ${pro22.per100}g으로 가장 많고, 무지방이 아닌 그릭은 대체로 11~14g이고 지방이 함께 들어 있습니다.`,
    h1: "그릭요거트의 단백질, 꾸덕함으로 짐작하면 틀립니다",
    answer: `100g당 단백질이 가장 많은 것은 <b>그릭데이 무지방 프로 22</b>로 ${pro22.per100}g입니다. 무지방이 아닌 그릭요거트는 11~14g 정도이고 <b>지방</b>이 함께 들어 있습니다. 단백질이 목적이면 '무지방'이나 '프로틴'이라고 적힌 쪽을 보세요.`,
    body: `<h2>같은 100g, 전혀 다른 요거트</h2>
${versus("그릭데이 무지방 프로 22", "강훈목장 시그니처", [
  ["단백질", `${pro22.protein}g`, `${farm.protein}g`],
  ["지방", `${pro22.fat}g`, `${farm.fat}g`],
  ["열량", `${pro22.kcal}kcal`, `${farm.kcal}kcal`],
  ["당류", `${pro22.sugar}g`, `${farm.sugar}g`],
])}
<p>둘 다 '그릭요거트'라고 적혀 있습니다. 하지만 숫자로 보면 하나는 단백질 간식이고, 하나는 열량의 절반 넘게 지방에서 나오는 음식입니다. 어느 쪽이 좋다기보다 쓰임이 다릅니다.</p>
<h2>100g당 단백질이 많은 순서</h2>
<p>컵 크기가 제각각이라 100g으로 맞췄습니다. 지방 칸을 함께 보면 어떤 요거트인지 바로 알 수 있습니다.</p>
${table(list, ["per100", "fat", "kcal", "sugar"], "150g 이하 한 컵짜리. 첫 칸은 100g당 단백질, 나머지는 한 컵 전체 값입니다")}
<h2>목적별로 하나씩</h2>
${picks([
  [pro22, "단백질이 목적", `한 컵 ${pro22.kcal}kcal에 단백질 ${pro22.protein}g, 지방 0g입니다.`],
  [yo, "열량을 낮출 때", `${yo.capacity}에 단백질 ${yo.protein}g, ${yo.kcal}kcal. 그릭이 아니라 단백질을 더한 일반 요거트입니다.`],
  [plain, "토스트나 그래놀라에", `한 컵에 단백질 ${plain.protein}g, 지방 ${plain.fat}g입니다.`],
])}
${faq([
  ["집에서 유청을 빼면 단백질이 늘어나나요?", "물과 유청이 빠져 100g당 비율은 올라갑니다. 하지만 유청에도 단백질이 있어서, 처음 부은 요거트 전체로 따지면 단백질은 조금 줄어듭니다."],
  ["플레인은 당류가 왜 0g이 아닌가요?", "설탕을 넣지 않아도 우유에 원래 있던 유당이 남기 때문입니다."],
])}`,
  };
}

function powderRatio() {
  const seen = new Set();
  const all = P.powder.filter((p) => p.serving && p.protein && p.sugar !== undefined).sort(desc(ratio));
  const top = all.filter((p) => { const k = p.brand + p.name.replace(/\(.*/, ""); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 15);
  const wpi = get("onedaynutrition-wpi-1300"), isp = get("sp-sports-isp-unflavored-1200"), now = get("nowfoods-whey-isolate-unflavored-2270"), choco = get("oneulbody-hprotein-wpi-choco-1000");
  const low = all.filter((p) => ratio(p) < 50).length;
  must(wpi.protein === 27 && wpi.serving === 30 && isp.sodium >= 300, "파우더 비율");
  return {
    slug: "protein-powder-ratio", cover: "onedaynutrition-wpi-1300", cat: "powder", crumb: "파우더",
    title: "단백질 보충제 순도 비교: 가루의 몇 %가 단백질일까",
    desc: `단백질 보충제 ${all.length}종을 1회 단백질 ÷ 1회량으로 다시 계산했습니다. 높은 제품은 ${r1(ratio(all[0]))}%, 절반이 안 되는 제품도 ${low}종입니다.`,
    h1: "단백질 보충제, 한 스쿱에서 진짜 단백질은 얼마나 될까",
    answer: `보충제 ${all.length}종을 계산해 보니 가장 높은 제품은 가루의 <b>${r1(ratio(all[0]))}%</b>가 단백질이었고, <b>절반도 안 되는 제품이 ${low}종</b>이었습니다. 포장 앞의 '단백질 30g'만 보지 말고 한 스쿱의 무게로 나눠 보세요.`,
    body: `<h2>계산은 30초면 됩니다</h2>
<p class="formula">1회 단백질(g) ÷ 1회 제공량(g) × 100</p>
<p>단백질 30g이 든 두 제품이 있어도 하나는 한 스쿱이 35g, 하나는 60g일 수 있습니다. 앞의 것은 86%, 뒤의 것은 50%입니다. 나머지는 탄수화물과 지방, 향료가 채웁니다.</p>
${table(top, ["ratio", "protein", "serving", "sugar"], "같은 제품의 다른 맛은 비율이 가장 높은 것 하나만 실었습니다")}
<h2>비율이 높으면 무조건 좋을까</h2>
<p>그렇지는 않습니다. 비율이 90%에 가까우면 맛을 내는 재료가 들어갈 자리가 거의 없습니다. 매일 물에 타 마실 거라면 맛이 맞는지가 더 중요할 수 있습니다. 체중을 늘리는 중이라면 탄수화물이 섞인 제품이 오히려 목적에 맞습니다.</p>
${picks([
  [wpi, "순도 우선", `단백질 비율 ${r1(ratio(wpi))}%, ${wpi.kcal}kcal입니다. 1회 30g 가운데 27g이 단백질입니다.`],
  [choco, "맛도 필요할 때", `초코 맛인데도 ${r1(ratio(choco))}%입니다. 한 번에 단백질 ${choco.protein}g을 먹습니다.`],
  [isp, "우유를 못 먹을 때", `분리대두단백이라 유당이 없습니다. 대신 나트륨이 1회 ${isp.sodium}mg으로 유청 제품보다 훨씬 많습니다.`],
  [now, "대용량 무맛", `${now.capacity} 한 통입니다. 1회 ${now.kcal}kcal에 단백질 ${now.protein}g, 나트륨 ${now.sodium}mg.`],
])}
${faq([
  ["비율이 낮은 제품은 나쁜 제품인가요?", "식사 대신 먹거나 체중을 늘리려고 탄수화물을 일부러 넣은 제품이 많습니다. 단백질만 필요할 때 비싸게 사는 셈이 될 뿐입니다."],
  ["스쿱 무게는 믿어도 되나요?", "가루를 눌러 담느냐에 따라 달라집니다. 처음 한 번은 주방 저울로 1회 제공량을 재서 스쿱의 어디까지인지 표시해 두면 편합니다."],
])}`,
  };
}

export const pages = [zeroSugar(), selexHymune(), proteinBar(), powderRatio(), newyorkWhey(), dymatize(), soymilk(), greek()];
