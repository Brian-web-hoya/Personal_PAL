"use client";
import React, { useMemo, useState } from "react";

const distanceOptions = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const nearOptions = [25, 30, 35, 40, 45];

const rowIndexByNear: Record<number, number> = { 25: 1, 30: 2, 35: 3, 40: 4, 45: 5 };
const colIndexByDistance: Record<number, number> = {
  15: 1, 20: 2, 25: 3, 30: 4, 35: 5, 40: 6, 45: 7, 50: 8, 55: 9, 60: 10,
};

function codeFrom(nearPct: number, distancePct: number): number | null {
  const r = rowIndexByNear[nearPct];
  const c = colIndexByDistance[distancePct];
  if (!r || !c) return null;
  return r * 100 + c;
}

function paramsFromCode(code: number): { near: number; distance: number } | null {
  if (!Number.isInteger(code) || code < 101 || code > 510) return null;
  const row = Math.floor(code / 100);
  const col = code % 100;
  if (row < 1 || row > 5 || col < 1 || col > 10) return null;
  const near = 25 + (row - 1) * 5;
  const distance = 15 + (col - 1) * 5;
  if (!nearOptions.includes(near) || !distanceOptions.includes(distance)) return null;
  return { near, distance };
}

function runTests() {
  console.assert(codeFrom(40, 45) === 407, "Test A failed: 40/45 → 407");
  console.assert(codeFrom(40, 50) === 408, "Test B failed: 40/50 → 408");
  console.assert(codeFrom(35, 25) === 303, "Test C failed: 35/25 → 303");
  const p1 = paramsFromCode(407);
  console.assert(!!p1 && p1.near === 40 && p1.distance === 45, "Test D failed: 407 → 40/45");
  console.assert(paramsFromCode(999) === null, "Test E failed: 999 → null");
}
if (typeof window !== "undefined") { try { runTests(); } catch (e) { console.warn("tests failed", e); } }

export default function Page() {
  const [distancePct, setDistancePct] = useState<number>(45);
  const [nearPct, setNearPct] = useState<number>(40);

  const code = useMemo(() => codeFrom(nearPct, distancePct), [nearPct, distancePct]);
  const middlePct = useMemo(() => 100 - distancePct - nearPct, [distancePct, nearPct]);

  const brandPresets: Record<string, number> = { ZEISS: 407, Essilor: 408, HOYA: 303 };
  function applyPreset(codeNum: number) {
    const result = paramsFromCode(codeNum);
    if (result) { setNearPct(result.near); setDistancePct(result.distance); }
  }

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-100 py-12 px-4 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl" />
      </div>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-4">
          HOYA 個人化鏡片參數選擇
        </h1>
        <div className="rounded-2xl bg-white/80 backdrop-blur ring-1 ring-black/5 shadow-lg p-5 md:p-6 space-y-6">
          <div className="text-sm text-gray-600 leading-relaxed">
            <p>中距離視覺需求＝<span className="font-mono">100% − 遠需求 − 近需求</span></p>
            <p className="italic text-gray-500">中距離百分比越高，周邊晃動感越低。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-gray-700">遠方視覺需求（水平）</span>
              <select
                className="rounded-xl border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800"
                value={distancePct}
                onChange={(e) => setDistancePct(Number(e.target.value))}
              >{distanceOptions.map((v) => (<option key={v} value={v}>{v}%</option>))}</select>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-gray-700">近方視覺需求（垂直）</span>
              <select
                className="rounded-xl border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800"
                value={nearPct}
                onChange={(e) => setNearPct(Number(e.target.value))}
              >{nearOptions.map((v) => (<option key={v} value={v}>{v}%</option>))}</select>
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">建議代碼</div>
              <div className="text-3xl font-semibold mt-1">{code ?? "—"}</div>
              <div className="text-xs text-gray-500 mt-1">（近→百位、遠→末兩位）</div>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">中距離視覺需求</div>
              <div className={`text-3xl font-semibold mt-1 ${middlePct < 0 ? "text-red-600" : ""}`}>{middlePct}%</div>
              <div className="text-xs text-gray-500 mt-1">（100% − {distancePct}% − {nearPct}%）</div>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">狀態</div>
              {middlePct < 0 ? (
                <div className="mt-1 text-sm font-medium text-red-600">遠＋近超過 100%，請調整。</div>
              ) : (<div className="mt-1 text-sm text-gray-700">參數有效</div>)}
            </div>
          </div>
          <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">
            <div className="text-sm font-medium text-gray-700 mb-3">快速帶入｜戴過的品牌</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(brandPresets).map(([brand, codeNum]) => (
                <button key={brand} onClick={() => applyPreset(codeNum)}
                  className="px-3 py-2 rounded-xl border border-gray-300 text-sm hover:shadow active:scale-[0.99]"
                  title={`${brand} → ${codeNum}`}>{brand} → {codeNum}</button>
              ))}
            </div>
          </div>
          <div className="text-xs text-gray-500">僅依檔案提供之百分比與對照規則計算；不額外引入其他參數或品牌選項。</div>
        </div>
      </div>
    </div>
  );
}
