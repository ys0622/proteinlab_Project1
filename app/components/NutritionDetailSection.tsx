import type { NutritionDetailRow } from "../data/products";

interface NutritionDetailSectionProps {
  rows: NutritionDetailRow[];
  capacity?: string;
  unit?: "bottle" | "piece" | "cup" | "pack" | "serving";
  /** unit="serving"(파우더)일 때 1회 제공량 g */
  servingSizeG?: number;
  unitLabelOverride?: string;
}

export default function NutritionDetailSection({
  rows,
  capacity,
  unit = "bottle",
  servingSizeG,
  unitLabelOverride,
}: NutritionDetailSectionProps) {
  const unitLabel = unitLabelOverride ??
    unit === "serving"
      ? `1회 제공량${servingSizeG ? `(${servingSizeG}g)` : ""}`
      : unit === "piece" ? "1개" : unit === "cup" ? "1컵" : unit === "pack" ? "1팩" : "1병";

  return (
    <section
      className="overflow-hidden rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8]"
      style={{ borderRadius: "16px" }}
    >
      <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: "#3d3d3d" }}>
            영양성분 상세 ({unitLabel} 기준)
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {capacity ? (
            <span className="text-xs" style={{ color: "#999" }}>
              총 내용량 {capacity}
            </span>
          ) : null}
        </div>
      </div>

      {/* 모바일: 항목이 10개 넘으면 한 줄 표는 머리글이 세로로 쪼개지고 숫자가 겹친다(12/1 점검). 2열 목록으로 보인다. */}
      <dl className="grid grid-cols-2 gap-px border-t border-[#e8e6e3] bg-[#f0eeeb] sm:hidden">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between gap-2 bg-white px-3 py-2">
            <dt className="text-[12px] text-[#6b6b6b]">{label}</dt>
            <dd className="whitespace-nowrap text-[13px] font-semibold text-[#3d3d3d]">{value}</dd>
          </div>
        ))}
        {rows.length % 2 === 1 ? <div aria-hidden="true" className="bg-white" /> : null}
      </dl>

      <div className="relative hidden border-t border-[#e8e6e3] sm:block">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[400px] border-collapse text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
          <thead>
            <tr>
              {rows.map(({ label }) => (
                <th
                  key={label}
                  className="border-r border-[#f0eeeb] px-2 py-2 text-center font-medium last:border-r-0"
                  style={{ color: "#6b6b6b", background: "#f9f8f5", fontSize: "12px" }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {rows.map(({ label, value }) => (
                <td
                  key={label}
                  className="border-r border-[#f0eeeb] px-2 py-2.5 text-center last:border-r-0"
                  style={{ color: "#3d3d3d", fontWeight: 600, background: "#fff", fontSize: "13px" }}
                >
                  {value}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        </div>
      </div>
    </section>
  );
}
