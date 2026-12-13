import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Gender } from "../types";
import { useApp } from "../AppContext";
import { CATEGORIES, DUMBBELL_MAX_OPTIONS, DUMBBELL_PREFIX, HOME_EQUIP_OPTIONS } from "../data/exercises";
import { buildTodayMarkdown, dumbbellMax, getRecommendedWeightText, localDateStr, maskEmail, sha256 } from "../lib/db";

function AuthCard() {
  const { db, update, toast, me, cloud, auth, setGateOpen } = useApp();
  const [tab, setTab] = useState("login");
  const [f, setF] = useState({ nick: "", pass: "", email: "", birth: "", gender: "M", lNick: "", lPass: "" });
  const set = (k: string) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const u = me;

  async function signup(e: FormEvent) {
    e.preventDefault();
    const nickname = f.nick.trim();
    const passHash = await sha256(nickname + ":" + f.pass);
    update((d) => {
      d.users[nickname] = { nickname, passHash, email: f.email.trim(), birth: f.birth, gender: f.gender };
      d.currentUser = nickname;
      d.body.gender = f.gender as Gender;
    });
    toast("보안 회원가입 및 로그인이 완료되었습니다!");
  }

  async function login(e: FormEvent) {
    e.preventDefault();
    const nickname = f.lNick.trim();
    const user = db.users[nickname];
    if (!user) return toast("등록되지 않은 닉네임입니다.");
    if ((await sha256(nickname + ":" + f.lPass)) !== user.passHash) return toast("암호가 일치하지 않습니다.");
    update((d) => { d.currentUser = nickname; });
    toast(`${nickname}님 환영합니다!`);
  }

  return (
    <div className="panel-card">
      <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>🔐 회원가입 · 로그인 <small className="sub">{cloud ? "(보안 서버 인증)" : "(SHA-256 암호화 로컬 DB)"}</small></h2>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 12 }}>
        {cloud ? "계정 정보는 보안 인증 서버(Supabase)에서 관리되며 비밀번호는 암호화되어 저장됩니다." : "개인정보 보호를 위해 비밀번호는 브라우저 Web Crypto SHA-256으로 단방향 해시 암호화되어 내 기기에만 저장됩니다."}
      </p>
      {u ? (
        <div className="stat-box" style={{ marginBottom: 12 }}>
          <div style={{ fontSize: "0.84rem", lineHeight: 1.6 }}>
            닉네임: <strong>{u.nickname}</strong> ({u.gender === "M" ? "남성" : "여성"})<br />
            이메일: {maskEmail(u.email)} · {cloud ? "서버 인증" : "암호: SHA-256 해시 보호됨"}
          </div>
          <button className="btn-secondary" style={{ marginTop: 8 }} onClick={async () => { if (cloud) { await auth.signOut(); setGateOpen(true); } else { update((d) => { d.currentUser = null; }); } toast("로그아웃되었습니다."); }}>로그아웃</button>
        </div>
      ) : cloud ? (
        <button className="btn-primary" onClick={() => setGateOpen(true)}>🔐 로그인 / 회원가입 하기</button>
      ) : (
        <div>
          <div className="ctrl-group" style={{ marginBottom: 10 }}>
            <button className={tab === "login" ? "btn-primary" : "btn-secondary"} onClick={() => setTab("login")}>로그인</button>
            <button className={tab === "signup" ? "btn-primary" : "btn-secondary"} onClick={() => setTab("signup")}>회원가입</button>
          </div>
          {tab === "login" ? (
            <form className="form-grid" onSubmit={login}>
              <label className="form-field full">닉네임<input type="text" required placeholder="닉네임 입력" value={f.lNick} onChange={set("lNick")} /></label>
              <label className="form-field full">암호<input type="password" required placeholder="암호 입력" value={f.lPass} onChange={set("lPass")} /></label>
              <button type="submit" className="btn-primary full-btn">로그인하기</button>
            </form>
          ) : (
            <form className="form-grid" onSubmit={signup}>
              <label className="form-field">닉네임<input type="text" required placeholder="예: 헬린이왕" value={f.nick} onChange={set("nick")} /></label>
              <label className="form-field">암호<input type="password" required minLength={4} placeholder="4자 이상" value={f.pass} onChange={set("pass")} /></label>
              <label className="form-field full">이메일<input type="email" required placeholder="example@email.com" value={f.email} onChange={set("email")} /></label>
              <label className="form-field">생년월일<input type="date" required value={f.birth} onChange={set("birth")} /></label>
              <label className="form-field">성별
                <select value={f.gender} onChange={set("gender")}><option value="M">남성</option><option value="F">여성</option></select>
              </label>
              <button type="submit" className="btn-primary full-btn">암호화 회원가입 &amp; 저장</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function BodyCard() {
  const { db, update, toast } = useApp();
  const [f, setF] = useState({ gender: db.body.gender, height: db.body.height, weight: db.body.weight, muscle: db.body.muscle, level: String(db.body.level) });
  const set = (k: string) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  function save(e: FormEvent) {
    e.preventDefault();
    update((d) => {
      d.body = {
        gender: f.gender,
        height: Number(f.height) || 175,
        weight: Number(f.weight) || 72,
        muscle: Number(f.muscle) || 32,
        level: Number(f.level) || 1
      };
    });
    toast("인바디 정보 저장 및 적정 무게가 업데이트되었습니다!");
  }
  const chest = CATEGORIES[0].items[0];
  const leg = CATEGORIES[2].items[0];
  return (
    <div className="panel-card">
      <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>📏 신체 · 인바디(근력) &amp; 적정 무게 세팅</h2>
      <form className="form-grid" onSubmit={save}>
        <label className="form-field">성별
          <select value={f.gender} onChange={set("gender")}><option value="M">남성</option><option value="F">여성</option></select>
        </label>
        <label className="form-field">키 (cm)<input type="number" min="120" max="220" value={f.height} onChange={set("height")} /></label>
        <label className="form-field">몸무게 (kg)<input type="number" min="35" max="180" value={f.weight} onChange={set("weight")} /></label>
        <label className="form-field">인바디 골격근량 (kg)<input type="number" step="0.1" min="10" max="70" value={f.muscle} onChange={set("muscle")} /></label>
        <label className="form-field full"><span>근력 수준 <small className="sub">(적정 무게 자동 계산)</small></span>
          <select value={f.level} onChange={set("level")}>
            <option value="0.75">초급 (헬린이 · 가벼운 무게)</option>
            <option value="1">중급 (일반 홈트/헬스)</option>
            <option value="1.3">숙련 (고중량 도전)</option>
          </select>
        </label>
        <button type="submit" className="btn-primary full-btn">인바디 저장 &amp; 적정 무게 자동 적용</button>
      </form>
      <div className="tip-box" style={{ marginTop: 10 }}>
        <strong>현재 적정 덤벨 세팅:</strong> 가슴({getRecommendedWeightText(chest, db.body, db.homeEquip)}) · 하체({getRecommendedWeightText(leg, db.body, db.homeEquip)}) · 팔/어깨(추천 10kg)
      </div>
    </div>
  );
}

function EquipCards() {
  const { db, update, toast } = useApp();
  // 덤벨(최대 무게)은 따로 고르고, 나머지 기구는 체크/직접 추가 (계정별로 서버에 저장)
  const [dbMax, setDbMax] = useState(dumbbellMax(db.homeEquip));
  const [equip, setEquip] = useState(db.homeEquip.filter((e) => !/조절식 덤벨|미니덤벨/.test(e)));
  const [custom, setCustom] = useState("");
  const customItems = equip.filter((e) => !HOME_EQUIP_OPTIONS.includes(e));
  const addCustom = () => {
    const v = custom.trim().slice(0, 30);
    if (!v) return;
    if (equip.length >= 30) return toast("기구는 최대 30개까지 추가할 수 있습니다.");
    if (!equip.includes(v) && !/조절식 덤벨|미니덤벨/.test(v)) setEquip((s) => [...s, v]);
    setCustom("");
  };
  const [gymName, setGymName] = useState(db.gymName || "");
  const [names, setNames] = useState(db.gymMachines.map((m) => m.name));
  const toggle = (eq: string) => setEquip((s) => (s.includes(eq) ? s.filter((x) => x !== eq) : [...s, eq]));

  return (
    <div className="grid-2" style={{ marginTop: 14 }}>
      <div className="panel-card">
        <h2 style={{ fontSize: "1rem", marginBottom: 6 }}>🏠 홈트 보유 기구 DB <small className="sub">(한 번만 저장)</small></h2>
        <p style={{ fontSize: "0.78rem", color: "var(--muted)" }}>내 계정에 저장되어 기기를 바꿔도 유지됩니다. 홈트 모드의 추천 무게에 반영됩니다.</p>
        <label className="form-field full" style={{ marginBottom: 8 }}>🏋️ 덤벨 · 최대 무게
          <select value={String(dbMax)} onChange={(e) => setDbMax(Number(e.target.value))}>
            <option value="0">덤벨 없음</option>
            {DUMBBELL_MAX_OPTIONS.map((k) => <option key={k} value={k}>최대 {k}kg (원판 조절식)</option>)}
          </select>
          <small style={{ color: "var(--muted)" }}>
            {dbMax > 0 ? `최대 ${dbMax}kg이면 원판을 빼서 그보다 가벼운 무게도 만들 수 있어, 추천 무게가 ${dbMax}kg을 넘지 않게 맞춰 줍니다.` : "덤벨이 없으면 물병·배낭으로 대체하도록 안내합니다."}
          </small>
        </label>
        <div className="chip-grid">
          {[...HOME_EQUIP_OPTIONS, ...customItems].map((eq) => (
            <label className="check-chip" key={eq}>
              <input type="checkbox" checked={equip.includes(eq)} onChange={() => toggle(eq)} /><span>{eq}</span>
            </label>
          ))}
        </div>
        <form style={{ display: "flex", gap: 6, marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); addCustom(); }}>
          <input placeholder="목록에 없는 기구 직접 추가 (예: 아령 3kg)" maxLength={30} value={custom} onChange={(e) => setCustom(e.target.value)} style={{ flex: 1 }} />
          <button className="btn-secondary">추가</button>
        </form>
        <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => { update((d) => { d.homeEquip = dbMax > 0 ? [DUMBBELL_PREFIX + dbMax + "kg", ...equip] : equip; }); toast("홈트 보유 기구 DB가 저장되었습니다!"); }}>홈트 기구 DB 저장</button>
      </div>

      <div className="panel-card">
        <h2 style={{ fontSize: "1rem", marginBottom: 6 }}>🏢 헬스장 선택 &amp; 기구 번호 매핑</h2>
        <div className="form-grid" style={{ marginBottom: 8 }}>
          <label className="form-field full">이용 중인 헬스장 이름
            <input type="text" placeholder="예: 우리동네 피트니스" value={gymName} onChange={(e) => setGymName(e.target.value)} />
          </label>
        </div>
        <div className="stage-list" style={{ maxHeight: 220, overflowY: "auto" }}>
          {db.gymMachines.map((m, i) => (
            <div className="stage-item" style={{ padding: "7px 10px" }} key={m.no + i}>
              <span style={{ fontWeight: 700, color: "var(--rest)", minWidth: 38 }}>{m.no}</span>
              <input type="text" value={names[i] ?? ""} style={{ flex: 1, padding: "5px 8px", fontSize: "0.8rem" }}
                onChange={(e) => setNames((s) => s.map((x, j) => (j === i ? e.target.value : x)))} />
            </div>
          ))}
        </div>
        <button className="btn-primary" style={{ marginTop: 10 }} onClick={() => {
          update((d) => {
            d.gymName = gymName.trim() || "우리동네 헬스장";
            d.gymMachines.forEach((m, i) => { m.name = (names[i] || "").trim() || m.name; });
          });
          toast("헬스장 및 기구 번호가 저장되었습니다!");
        }}>헬스장 · 기구 번호 저장</button>
      </div>
    </div>
  );
}

function ObsidianCard() {
  const { db, toast, obsidian: o } = useApp();
  const md = () => buildTodayMarkdown(db);
  const todayStr = localDateStr();

  function copy() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md()).then(() => toast("Obsidian 마크다운이 복사되었습니다!")).catch(() => {});
    }
  }
  function download() {
    const blob = new Blob([md()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${todayStr}_운동기록.md`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast(`${todayStr}_운동기록.md 다운로드 시작!`);
  }

  return (
    <div className="panel-card" style={{ marginTop: 14 }}>
      <div className="routine-header">
        <h2>📂 Obsidian 로컬 폴더 직접 연결 <small className="sub">(localhost 전용)</small></h2>
        <span className="mode-pill">{o.name ? `연결됨: ${o.name}` : "미연결"}</span>
      </div>
      <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 10 }}>
        PC 크롬/엣지에서 폴더 선택 버튼을 누르면, 운동 기록(<code>YYYY-MM-DD_운동기록.md</code>)을 선택한 폴더에 직접 읽고 쓸 수 있습니다. (폴더 연결은 보안 컨텍스트에서만 지원되며, 지원하지 않는 브라우저에서는 복사/다운로드를 사용하세요.)
      </p>
      <div className="ctrl-group" style={{ marginBottom: 10 }}>
        <button className="btn-primary" onClick={o.connect}>📂 Obsidian 폴더 연결</button>
        <button className="btn-amber" onClick={() => o.writeToday(db, false)}>📝 오늘 기록 .md 저장</button>
        <button className="btn-secondary" onClick={o.readNotes}>🔄 폴더 노트 읽기</button>
        <button className="btn-secondary" onClick={copy}>📋 마크다운 복사</button>
        <button className="btn-secondary" onClick={download}>⬇️ .md 다운로드</button>
      </div>
      <label className="check-chip" style={{ marginBottom: 10 }}>
        <input type="checkbox" checked={o.autoSave} onChange={(e) => o.setAutoSave(e.target.checked)} />
        <span>운동 완료 시 연결된 Obsidian 폴더에 자동 저장</span>
      </label>
      <div className="tip-box" style={{ marginTop: 6 }}>
        {o.notes.type === "list" ? (
          <>
            <strong>📁 {o.notes.folder} ({o.notes.count}개 노트):</strong>
            {(o.notes.files || []).map((f) => <div key={f.name}>• <code>{f.name}</code> ({f.size}B)</div>)}
          </>
        ) : (
          o.notes.text || <>연결된 폴더의 <code>.md</code> 노트 목록이 여기에 표시됩니다.</>
        )}
      </div>
    </div>
  );
}

export default function AccountView() {
  return (
    <div className="view-section active">
      <div className="grid-2">
        <AuthCard />
        <BodyCard />
      </div>
      <EquipCards />
      <ObsidianCard />
    </div>
  );
}
