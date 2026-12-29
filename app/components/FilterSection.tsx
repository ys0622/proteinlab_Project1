"use client";

import { useMemo, useState } from "react";
import type { BarFilters, ChickenFilters, DrinkFilters, PowderFilters, ShakeFilters, SnackFilters, SoymilkFilters, YogurtFilters } from "../lib/productFilters";

const drinkProteinOptions = ["초고단백(40g 이상)", "고단백(20g 이상)", "일반단백(20g 미만)"];
const drinkSourceOptions = ["식물성", "혼합"];
const drinkTasteOptions = ["고소/견과", "과일맛", "바나나/바닐라", "초콜릿/케이크", "커피", "기타"];
const drinkVolumeOptions = ["200mL 이하", "200~300mL", "300~400mL", "400mL 이상"];

const barProteinOptions = ["고단백(20g 이상)", "중간단백(15~20g)", "일반단백(15g 미만)"];
const barSugarOptions = ["당류 0g", "저당(5g 미만)", "보통당(5~10g)", "고당(10g 이상)"];
const barWeightOptions = ["50g 이하", "50~60g", "60g 이상"];

const yogurtProteinOptions = ["고단백(15g 이상)", "중간단백(10~15g)", "일반단백(10g 미만)"];
const yogurtSugarOptions = ["당류 0g", "저당(5g 미만)", "보통당(5~10g)", "고당(10g 이상)"];
const yogurtTypeOptions = ["Greek yogurt", "Drinking yogurt", "Protein yogurt"];
const yogurtFlavorOptions = ["플레인", "초코", "바나나", "베리", "기타"];
const soymilkProteinOptions = ["고단백(11g 이상)", "단백질 강화(8~10g)", "일반(5~7g)"];
const soymilkSugarOptions = ["저당(3g 미만)", "보통당(3~6g)", "고당(6g 이상)"];
const soymilkFlavorOptions = ["플레인", "검은콩", "초코", "견과", "기타"];
const shakeUseCaseOptions = ["운동보충형", "식사대용형", "저당형"];
const shakeFiberOptions = ["식이섬유 높음(5g 이상)", "식이섬유 보통(3~5g)", "식이섬유 낮음(3g 미만)"];
const shakeTasteOptions = ["초콜릿/디저트", "커피", "곡물/미숫가루", "말차/차", "과일", "고소/견과", "기타"];
const powderTypeOptions = ["웨이", "아이솔레이트(WPI)", "식물성", "난백(계란)", "혼합", "시니어", "게이너", "식사대용"];
const powderOriginOptions = ["국내", "해외 직구"];
const chickenTypeOptions = ["통살", "스테이크", "소시지", "큐브", "볼", "크리스피", "훈제", "스팀", "슬라이스"];
const chickenStorageOptions = ["냉동", "냉장", "실온"];
const snackTypeOptions = ["칩·크래커", "퍼프·볼", "쿠키·웨하스", "시리얼·그래놀라"];

const labelMinWidth = "5rem";
const chipBase =
  "inline-flex items-center justify-center rounded-full border px-2 text-[10px] leading-none transition-colors sm:text-[11px]";
const chipUnselected =
  "border-[var(--border)] bg-white text-[#454545] hover:border-[var(--accent)] hover:bg-[var(--accent-light)] hover:text-[var(--accent)]";
const chipSelected =
  "border-[var(--accent)] bg-[var(--accent-light)] font-medium text-[var(--accent)]";
const detailFilterButton =
  "inline-flex h-7 items-center gap-1.5 rounded-full border border-[#d8d3cc] bg-white px-2.5 text-[11px] font-bold text-[#454545] shadow-[0_1px_4px_rgba(50,40,30,0.06)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-light)] hover:text-[var(--accent)] md:px-3";

function FilterRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start">
      <div className="flex shrink-0 items-center" style={{ minWidth: labelMinWidth, height: "26px" }}>
        <p
          className="text-[11px] font-bold leading-none text-[var(--foreground-muted)]"
          style={{ margin: 0 }}
        >
          {title}
        </p>
      </div>
      <div className="flex flex-1 flex-wrap items-center gap-1.5" style={{ minHeight: "26px" }}>
        {children}
      </div>
    </div>
  );
}

function FilterChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${chipBase} ${selected ? chipSelected : chipUnselected}`}
      style={{
        height: "26px",
        borderRadius: "13px",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {label}
    </button>
  );
}

type SharedProps = {
  onResetFilters: () => void;
  mobileToolbarSlot?: React.ReactNode;
  desktopFooterSlot?: React.ReactNode;
  desktopSearchSlot?: React.ReactNode;
};

type FilterSectionProps =
  | ({
      productType: "drink";
      filters: DrinkFilters;
      onFilterToggle: (key: keyof DrinkFilters, value: string) => void;
      drinkBrandOptions?: string[];
    } & SharedProps)
  | ({
      productType: "bar";
      filters: BarFilters;
      onFilterToggle: (key: keyof BarFilters, value: string) => void;
      barBrandOptions?: string[];
    } & SharedProps)
  | ({
      productType: "yogurt";
      filters: YogurtFilters;
      onFilterToggle: (key: keyof YogurtFilters, value: string) => void;
      yogurtBrandOptions?: string[];
      yogurtTypeOptions?: string[];
      yogurtFlavorOptions?: string[];
    } & SharedProps)
  | ({
      productType: "shake";
      filters: ShakeFilters;
      onFilterToggle: (key: keyof ShakeFilters, value: string) => void;
      shakeBrandOptions?: string[];
    } & SharedProps)
  | ({
      productType: "soymilk";
      filters: SoymilkFilters;
      onFilterToggle: (key: keyof SoymilkFilters, value: string) => void;
      soymilkBrandOptions?: string[];
    } & SharedProps)
  | ({
      productType: "powder";
      filters: PowderFilters;
      onFilterToggle: (key: keyof PowderFilters, value: string) => void;
    } & SharedProps)
  | ({
      productType: "chicken";
      filters: ChickenFilters;
      onFilterToggle: (key: keyof ChickenFilters, value: string) => void;
    } & SharedProps)
  | ({
      productType: "snack";
      filters: SnackFilters;
      onFilterToggle: (key: keyof SnackFilters, value: string) => void;
    } & SharedProps);

export default function FilterSection(props: FilterSectionProps) {
  const {
    productType,
    filters,
    onFilterToggle,
    onResetFilters,
    mobileToolbarSlot,
    desktopFooterSlot,
    desktopSearchSlot,
  } = props;
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [pcFilterOpen, setPcFilterOpen] = useState(false);

  const activeChips = useMemo((): string[] => {
    const chips: string[] = [];
    for (const [key, value] of Object.entries(filters)) {
      if (!Array.isArray(value) || value.length === 0) continue;
      const values = value as string[];
      if (key === "brand") {
        const shown = values.slice(0, 2);
        const extra = values.length - 2;
        chips.push(`브랜드: ${shown.join(" · ")}${extra > 0 ? ` +${extra}` : ""}`);
      } else {
        chips.push(values[0] + (values.length > 1 ? ` +${values.length - 1}` : ""));
      }
    }
    return chips.slice(0, 4);
  }, [filters]);

  const sortedDrinkBrandOptions = useMemo(
    () => [...(props.productType === "drink" ? props.drinkBrandOptions ?? [] : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );
  const sortedBarBrandOptions = useMemo(
    () => [...(props.productType === "bar" ? props.barBrandOptions ?? [] : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );
  const sortedYogurtBrandOptions = useMemo(
    () => [...(props.productType === "yogurt" ? props.yogurtBrandOptions ?? [] : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );
  const sortedYogurtTypeOptions = useMemo(
    () => [...(props.productType === "yogurt" ? props.yogurtTypeOptions ?? yogurtTypeOptions : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );
  const sortedYogurtFlavorOptions = useMemo(
    () =>
      [...(props.productType === "yogurt" ? props.yogurtFlavorOptions ?? yogurtFlavorOptions : [])].sort((a, b) =>
        a.localeCompare(b, "ko"),
      ),
    [props],
  );
  const sortedSoymilkBrandOptions = useMemo(
    () => [...(props.productType === "soymilk" ? props.soymilkBrandOptions ?? [] : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );
  const sortedShakeBrandOptions = useMemo(
    () => [...(props.productType === "shake" ? props.shakeBrandOptions ?? [] : [])].sort((a, b) =>
      a.localeCompare(b, "ko"),
    ),
    [props],
  );

  const filterRows =
    productType === "drink" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="브랜드">
          {sortedDrinkBrandOptions.map((brand) => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand.includes(brand)}
              onClick={() => onFilterToggle("brand", brand)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 함량">
          {drinkProteinOptions.map((protein) => (
            <FilterChip
              key={protein}
              label={protein}
              selected={filters.protein.includes(protein)}
              onClick={() => onFilterToggle("protein", protein)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 원료">
          {drinkSourceOptions.map((source) => (
            <FilterChip
              key={source}
              label={source}
              selected={filters.source.includes(source)}
              onClick={() => onFilterToggle("source", source)}
            />
          ))}
        </FilterRow>
        <FilterRow title="맛">
          {drinkTasteOptions.map((taste) => (
            <FilterChip
              key={taste}
              label={taste}
              selected={filters.taste.includes(taste)}
              onClick={() => onFilterToggle("taste", taste)}
            />
          ))}
        </FilterRow>
        <FilterRow title="용량">
          {drinkVolumeOptions.map((volume) => (
            <FilterChip
              key={volume}
              label={volume}
              selected={filters.volume.includes(volume)}
              onClick={() => onFilterToggle("volume", volume)}
            />
          ))}
        </FilterRow>
      </div>
    ) : productType === "bar" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="브랜드">
          {sortedBarBrandOptions.map((brand) => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand.includes(brand)}
              onClick={() => onFilterToggle("brand", brand)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 함량">
          {barProteinOptions.map((protein) => (
            <FilterChip
              key={protein}
              label={protein}
              selected={filters.protein.includes(protein)}
              onClick={() => onFilterToggle("protein", protein)}
            />
          ))}
        </FilterRow>
        <FilterRow title="당류">
          {barSugarOptions.map((sugar) => (
            <FilterChip
              key={sugar}
              label={sugar}
              selected={filters.sugar.includes(sugar)}
              onClick={() => onFilterToggle("sugar", sugar)}
            />
          ))}
        </FilterRow>
        <FilterRow title="중량">
          {barWeightOptions.map((weight) => (
            <FilterChip
              key={weight}
              label={weight}
              selected={filters.weight.includes(weight)}
              onClick={() => onFilterToggle("weight", weight)}
            />
          ))}
        </FilterRow>
      </div>
    ) : productType === "yogurt" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="브랜드">
          {sortedYogurtBrandOptions.map((brand) => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand.includes(brand)}
              onClick={() => onFilterToggle("brand", brand)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 함량">
          {yogurtProteinOptions.map((protein) => (
            <FilterChip
              key={protein}
              label={protein}
              selected={filters.protein.includes(protein)}
              onClick={() => onFilterToggle("protein", protein)}
            />
          ))}
        </FilterRow>
        <FilterRow title="당류">
          {yogurtSugarOptions.map((sugar) => (
            <FilterChip
              key={sugar}
              label={sugar}
              selected={filters.sugar.includes(sugar)}
              onClick={() => onFilterToggle("sugar", sugar)}
            />
          ))}
        </FilterRow>
        <FilterRow title="제품 유형">
          {sortedYogurtTypeOptions.map((type) => (
            <FilterChip
              key={type}
              label={type}
              selected={filters.yogurtType.includes(type)}
              onClick={() => onFilterToggle("yogurtType", type)}
            />
          ))}
        </FilterRow>
        <FilterRow title="맛">
          {sortedYogurtFlavorOptions.map((flavor) => (
            <FilterChip
              key={flavor}
              label={flavor}
              selected={filters.flavor.includes(flavor)}
              onClick={() => onFilterToggle("flavor", flavor)}
            />
          ))}
        </FilterRow>
      </div>
    ) : productType === "soymilk" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="브랜드">
          {sortedSoymilkBrandOptions.map((brand) => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand.includes(brand)}
              onClick={() => onFilterToggle("brand", brand)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 함량">
          {soymilkProteinOptions.map((protein) => (
            <FilterChip
              key={protein}
              label={protein}
              selected={filters.protein.includes(protein)}
              onClick={() => onFilterToggle("protein", protein)}
            />
          ))}
        </FilterRow>
        <FilterRow title="당류">
          {soymilkSugarOptions.map((sugar) => (
            <FilterChip
              key={sugar}
              label={sugar}
              selected={filters.sugar.includes(sugar)}
              onClick={() => onFilterToggle("sugar", sugar)}
            />
          ))}
        </FilterRow>
        <FilterRow title="맛">
          {soymilkFlavorOptions.map((flavor) => (
            <FilterChip
              key={flavor}
              label={flavor}
              selected={filters.flavor.includes(flavor)}
              onClick={() => onFilterToggle("flavor", flavor)}
            />
          ))}
        </FilterRow>
      </div>
    ) : productType === "powder" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="파우더 유형">
          {powderTypeOptions.map((type) => (
            <FilterChip
              key={type}
              label={type}
              selected={filters.powderType.includes(type)}
              onClick={() => onFilterToggle("powderType", type)}
            />
          ))}
        </FilterRow>
        <FilterRow title="유통 구분">
          {powderOriginOptions.map((origin) => (
            <FilterChip
              key={origin}
              label={origin}
              selected={filters.origin.includes(origin)}
              onClick={() => onFilterToggle("origin", origin)}
            />
          ))}
        </FilterRow>
      </div>
    ) : productType === "chicken" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="형태">
          {chickenTypeOptions.map((type) => (
            <FilterChip key={type} label={type} selected={filters.chickenType.includes(type)} onClick={() => onFilterToggle("chickenType", type)} />
          ))}
        </FilterRow>
        <FilterRow title="보관">
          {chickenStorageOptions.map((storage) => (
            <FilterChip key={storage} label={storage} selected={filters.storage.includes(storage)} onClick={() => onFilterToggle("storage", storage)} />
          ))}
        </FilterRow>
      </div>
    ) : productType === "snack" ? (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="종류">
          {snackTypeOptions.map((type) => (
            <FilterChip key={type} label={type} selected={filters.snackType.includes(type)} onClick={() => onFilterToggle("snackType", type)} />
          ))}
        </FilterRow>
      </div>
    ) : (
      <div className="flex flex-col" style={{ gap: "4px" }}>
        <FilterRow title="브랜드">
          {sortedShakeBrandOptions.map((brand) => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand.includes(brand)}
              onClick={() => onFilterToggle("brand", brand)}
            />
          ))}
        </FilterRow>
        <FilterRow title="단백질 함량">
          {barProteinOptions.map((protein) => (
            <FilterChip
              key={protein}
              label={protein}
              selected={filters.protein.includes(protein)}
              onClick={() => onFilterToggle("protein", protein)}
            />
          ))}
        </FilterRow>
        <FilterRow title="당류">
          {barSugarOptions.map((sugar) => (
            <FilterChip
              key={sugar}
              label={sugar}
              selected={filters.sugar.includes(sugar)}
              onClick={() => onFilterToggle("sugar", sugar)}
            />
          ))}
        </FilterRow>
        <FilterRow title="용도">
          {shakeUseCaseOptions.map((useCase) => (
            <FilterChip
              key={useCase}
              label={useCase}
              selected={filters.useCase.includes(useCase)}
              onClick={() => onFilterToggle("useCase", useCase)}
            />
          ))}
        </FilterRow>
        <FilterRow title="식이섬유">
          {shakeFiberOptions.map((fiber) => (
            <FilterChip
              key={fiber}
              label={fiber}
              selected={filters.fiber.includes(fiber)}
              onClick={() => onFilterToggle("fiber", fiber)}
            />
          ))}
        </FilterRow>
        <FilterRow title="맛">
          {shakeTasteOptions.map((taste) => (
            <FilterChip
              key={taste}
              label={taste}
              selected={filters.taste.includes(taste)}
              onClick={() => onFilterToggle("taste", taste)}
            />
          ))}
        </FilterRow>
      </div>
    );

  return (
    <div className="pt-0">
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-3 pl-1">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((current) => !current)}
            className={detailFilterButton}
            aria-expanded={mobileFilterOpen}
          >
            상세 필터
            {activeChips.length > 0 ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] leading-none text-white">
                {activeChips.length}
              </span>
            ) : null}
            <span
              className={`inline-block transition-transform duration-200 ${mobileFilterOpen ? "rotate-180" : ""}`}
            >
              ▼
            </span>
          </button>
          {mobileToolbarSlot}
        </div>

        {mobileFilterOpen ? (
          <div className="filter-drawer pt-0">
            <div className="filter-drawer__handle" />
            {filterRows}
            <div className="filter-drawer__apply mt-1.5 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex h-7 items-center justify-center rounded-full border border-[var(--border)] bg-white px-3 text-[11px] font-semibold text-[var(--foreground-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                초기화
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="inline-flex h-7 items-center justify-center rounded-full bg-[var(--accent)] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                필터 적용
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="hidden md:block">
        {/* PC 토글 버튼 + 활성 필터 칩 */}
        <div className="flex items-center justify-between gap-3 pl-0.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPcFilterOpen((v) => !v)}
              className={detailFilterButton}
              aria-expanded={pcFilterOpen}
            >
              상세 필터
              {activeChips.length > 0 ? (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] leading-none text-white">
                  {activeChips.length}
                </span>
              ) : null}
              <span className={`inline-block transition-transform duration-200 ${pcFilterOpen ? "rotate-180" : ""}`}>
                ▼
              </span>
            </button>
            {!pcFilterOpen && activeChips.length > 0 && (
              <>
                <span className="text-[10px] text-[var(--foreground-muted)]">|</span>
                {activeChips.map((chip) => (
                  <span
                    key={chip}
                    className={`${chipBase} ${chipSelected}`}
                    style={{ height: "22px" }}
                  >
                    {chip}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-[11px] font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                  aria-label="필터 초기화"
                >
                  ×
                </button>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {pcFilterOpen ? (
              <>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex h-7 items-center justify-center rounded-full border border-[var(--border)] bg-white px-3 text-[11px] font-semibold text-[var(--foreground-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  초기화
                </button>
                <button
                  type="button"
                  onClick={() => setPcFilterOpen(false)}
                  className="inline-flex h-7 items-center justify-center rounded-full bg-[var(--accent)] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  필터 적용
                </button>
              </>
            ) : null}
            {desktopSearchSlot ? <div className="w-[220px]">{desktopSearchSlot}</div> : null}
          </div>
        </div>

        {/* PC 펼쳐진 필터 rows */}
        {pcFilterOpen && (
          <div className="mt-1">
            {filterRows}
          </div>
        )}

        {/* 빠른 큐레이션 — 항상 노출 */}
        {desktopFooterSlot ? (
          <div className={pcFilterOpen ? "mt-1.5 border-t border-[var(--border)] pt-1.5" : "mt-1"}>
            {desktopFooterSlot}
          </div>
        ) : null}
      </div>
    </div>
  );
}
