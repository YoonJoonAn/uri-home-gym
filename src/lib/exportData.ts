import type { DB } from "../types";
import { localDateStr } from "./db";

export function downloadText(name: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

// 운동 기록 CSV (엑셀에서 한글이 깨지지 않도록 UTF-8 BOM 포함)
export function exportLogsCsv(db: DB) {
  const rows = [...db.logs].sort((a, b) => (a.date < b.date ? -1 : 1));
  const head = "날짜,운동,횟수(세트 포함),소모 칼로리(kcal),가상 근성장(g)";
  const body = rows.map((l) => [l.date, q(l.title), l.reps, l.kcal, l.muscleGainG].join(","));
  downloadText(`우리집헬린이_운동기록_${localDateStr()}.csv`, "﻿" + [head, ...body].join("\r\n"), "text/csv;charset=utf-8");
  return rows.length;
}

// 전체 백업(JSON): 운동 기록·메모·신체·보유 기구 (+ 인바디 기록)
export function exportBackupJson(db: DB, inbody: unknown[] = []) {
  const data = { app: "우리집 헬린이", exportedAt: new Date().toISOString(), body: db.body, homeEquip: db.homeEquip, logs: db.logs, memos: db.memos, inbody };
  downloadText(`우리집헬린이_백업_${localDateStr()}.json`, JSON.stringify(data, null, 2), "application/json;charset=utf-8");
}
