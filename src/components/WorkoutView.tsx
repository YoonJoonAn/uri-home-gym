import { useEffect, useReducer, useRef, useState } from "react";
import { useApp } from "../AppContext";
import { CATEGORIES, DAY_NAMES } from "../data/exercises";
import { createPlayer, isActiveMode, TODAY_DAY, type PlayerDeps } from "../lib/player";
import type { ExerciseItem } from "../types";
import ScrollRow from "./ScrollRow";
import GymBar from "./GymBar";
import { embedSrc } from "../lib/customExercises";
import { getRecommendedWeightText, localDateStr, makeLog } from "../lib/db";

function usePlayer() {
  const { db, update, obsidian } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const depsRef = useRef<PlayerDeps>({} as PlayerDeps);
  const [, force] = useReducer((x) => x + 1, 0);

  // 엔진이 항상 최신 db / 콜백을 보도록 매 렌더마다 갱신
  depsRef.current = {
    db,
    video: videoRef.current,
    onRoutineDone(items: ExerciseItem[], sets: number) {
      const next = update((d) => { items.forEach((it) => d.logs.push(makeLog(it, d.body.weight, sets))); });
      if (obsidian.connected() && obsidian.autoSave) obsidian.writeToday(next, true);
    },
    onSingleDone(item: ExerciseItem, sets: number) {
      const next = update((d) => { d.logs.push(makeLog(item, d.body.weight, sets)); });
      if (obsidian.connected() && obsidian.autoSave) obsidian.writeToday(next, true);
    }
  };

  const ref = useRef<ReturnType<typeof createPlayer> | null>(null);
  if (!ref.current) ref.current = createPlayer(() => ({ ...depsRef.current, video: videoRef.current }), force);
  const P = ref.current;
  useEffect(() => () => P.dispose(), [P]);
  return { P, videoRef };
}

// 랜덤 연습 메뉴: 흩어져 있던 랜덤 버튼들을 하나로 묶음
function RandomMenu({ P }: { P: ReturnType<typeof createPlayer> }) {
  const [open, setOpen] = useState(false);
  const run = (fn: () => void) => { setOpen(false); fn(); };
  return (
    <div className="menu-wrap">
      <button type="button" className="btn-secondary menu-trigger" aria-expanded={open} onClick={() => setOpen((o) => !o)}>🎲 랜덤 연습 <span className="caret">▾</span></button>
      {open && (
        <>
          <div className="menu-backdrop" onClick={() => setOpen(false)} />
          <div className="menu-pop" role="menu">
            <button role="menuitem" onClick={() => run(() => P.reroll())}>🎲 오늘 5개 다시 뽑기</button>
            <button role="menuitem" onClick={() => run(() => P.startDifficulty("쉬움"))}>🟢 쉬움 랜덤 5개</button>
            <button role="menuitem" onClick={() => run(() => P.startDifficulty("보통"))}>🟡 보통 랜덤 5개</button>
            <button role="menuitem" onClick={() => run(() => P.startDifficulty("어려움"))}>🔴 어려움 랜덤 5개</button>
            <button role="menuitem" onClick={() => run(() => P.startAll10())}>🏆 주5일 랜덤 10개</button>
          </div>
        </>
      )}
    </div>
  );
}

// 영상 구간(시작~끝)이 있으면 그 구간만 반복 재생 (끝나면 iframe 을 다시 불러 시작 지점부터)
function ClipPlayer({ st }: { st: ExerciseItem }) {
  const [n, setN] = useState(0);
  const len = st.endSec ? st.endSec - (st.startSec || 0) : 0;
  useEffect(() => {
    if (!len) return;
    const t = setInterval(() => setN((x) => x + 1), (len + 1) * 1000);
    return () => clearInterval(t);
  }, [len, st.id]);
  return (
    <iframe
      key={st.id + ":" + n}
      title={st.title}
      src={embedSrc(st.embedId!, st.startSec || 0, st.endSec)}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      style={{ width: "100%", aspectRatio: "16 / 9", border: 0, borderRadius: 12 }}
    />
  );
}

export default function WorkoutView({ active }: { active?: boolean }) {
  const { db, update, toast, obsidian, me: account, cloud, exVersion } = useApp();
  void exVersion; // 등록 운동이 바뀌면 다시 그림
  const cloudMember = cloud && !!account; // 클라우드 로그인 시 이용권·출석·호출은 서버 데이터
  const { P, videoRef } = usePlayer();
  const S = P.S;
  const [memo, setMemo] = useState("");
  const [callOpen, setCallOpen] = useState(false);
  const [callMsg, setCallMsg] = useState("");

  const gym = db.envMode === "gym";
  const cat = P.activeCat();
  const st = S.items[S.idx];
  const hudSt = st || S.items[0];
  const activeNow = isActiveMode(S.mode);

  // 다른 화면으로 이동하거나 앱/탭이 백그라운드로 가면 자동 일시정지 (보이지 않는데 효과음이 나던 문제 방지)
  const pauseIfRunning = () => { if (isActiveMode(P.S.mode) && !P.S.paused) P.togglePause(); };
  const pauseRef = useRef(pauseIfRunning);
  pauseRef.current = pauseIfRunning;
  useEffect(() => { if (!active) pauseRef.current(); }, [active]);
  useEffect(() => {
    const f = () => { if (document.visibilityState === "hidden") pauseRef.current(); };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  const todayCat = CATEGORIES.find((c) => c.id === S.todayCatId) || CATEGORIES[0];
  const me = db.gymAdmin.members[0];
  const b = db.body;

  const weightLine = gym
    ? `🏢 ${db.gymName} 연동 중 · 기구 번호(#01~#14) 순서로 안내합니다.`
    : `🏠 홈트 모드 (${b.gender === "M" ? "남" : "여"} ${b.height}cm/${b.weight}kg · 근력 ${b.muscle}kg 기준 적정 무게 추천)`;

  let listTitle;
  if (S.activeDiffFilter) listTitle = `🎲 ${S.activeDiffFilter} 난이도 랜덤 5개`;
  else if (S.isAllMode) listTitle = "🏆 주 5일 전체 랜덤 10개";
  else listTitle = cat.id === "stretch" ? `${cat.label} · 6단계 동작` : `${cat.label} · 오늘의 랜덤 5개 (풀 ${cat.items.length}종)`;

  let banner, pill, pillCls = "mode-pill";
  if (S.mode === "idle") {
    banner = "준비됨 · 단계를 선택하세요";
    pill = gym ? `🏢 ${db.gymName}` : "🏠 홈트 모드";
  } else if (S.mode === "prep") {
    banner = "1번 동작 미리보기 · 기구 세팅"; pill = `${S.restDuration}초 세팅`; pillCls += " rest";
  } else if (S.mode === "rest") {
    banner = S.restNext.idx === S.idx ? `세트 사이 휴식 · 다음 ${S.restNext.set}/${S.sets}세트` : "다음 동작 미리보기 · 휴식/이동"; pill = `${S.restDuration}초 대기`; pillCls += " rest";
  } else if (S.mode === "done") {
    banner = "운동 완료!"; pill = "완료";
  } else {
    banner = st.title;
    pill = S.activeDiffFilter
      ? `${S.activeDiffFilter} 랜덤 (${S.idx + 1}/${S.items.length}) · ${S.set}/${S.sets}세트`
      : S.isAllMode ? `주5일 랜덤 (${S.idx + 1}/${S.items.length}) · ${S.set}/${S.sets}세트`
      : S.isFullRoutine ? `전체 진행 중 · ${S.set}/${S.sets}세트` : `개별 연습 중 · ${S.set}/${S.sets}세트`;
  }

  const doneInList = S.items.filter((it) => S.completedIds.has(it.id)).length;
  const unit = (x: ExerciseItem) => x.unit || "회";

  function sendCall() {
    const msg = callMsg.trim();
    if (!msg) return;
    const time = new Date().toTimeString().slice(0, 5);
    update((d) => { d.gymAdmin.calls.unshift({ sender: account?.nickname || "일반회원", msg, time, done: false }); });
    setCallMsg(""); setCallOpen(false);
    toast("직원에게 호출 메시지가 전송되었습니다!");
  }

  function saveMemo() {
    const text = memo.trim();
    const next = text ? update((d) => { d.memos.push({ date: localDateStr(), text }); }) : db;
    if (obsidian.connected()) obsidian.writeToday(next, false);
    else toast("운동 메모 및 오늘 기록이 저장되었습니다!");
  }

  return (
    <div className={"view-section" + (active ? " active" : "")}>
      <header>
        <div className="title-wrap">
          <h1>
            나만의 주 5일 홈트·헬스장 루틴
            <span className="today-badge">📅 오늘({DAY_NAMES[TODAY_DAY]}) 추천: {todayCat.label}</span>
          </h1>
          <p>{weightLine}</p>
        </div>
        <div className="top-actions">
          <div className="env-switch">
            <button className={"env-btn" + (!gym ? " active" : "")} onClick={() => update((d) => { d.envMode = "home"; })}>🏠 홈트</button>
            <button className={"env-btn" + (gym ? " active" : "")} onClick={() => update((d) => { d.envMode = "gym"; })}>🏢 헬스장</button>
          </div>
          <RandomMenu P={P} />
          <button className="btn-secondary icon-btn" title={S.soundEnabled ? "알림음 켜짐 (누르면 끔)" : "알림음 꺼짐 (누르면 켬)"} aria-label="알림음 켜고 끄기" onClick={() => P.toggleSound()}>{S.soundEnabled ? "🔊" : "🔇"}</button>
        </div>
      </header>

      <ScrollRow className="category-tabs" label="요일 및 부위별 카테고리" activeKey={S.activeCatId}>
        {CATEGORIES.map((c) => {
          const isToday = c.id === S.todayCatId;
          const doneCount = c.items.filter((it) => S.completedIds.has(it.id)).length;
          return (
            <button
              key={c.id}
              type="button"
              className={"tab-btn" + (c.id === S.activeCatId ? " active" : "") + (isToday ? " today-tab" : "")}
              onClick={() => P.selectCategory(c.id)}
            >
              <span>{isToday ? "★ " : ""}{c.label}</span>
              <span className="tab-count">{doneCount}/{c.items.length}</span>
            </button>
          );
        })}
      </ScrollRow>

      <div className="layout">
        <section className="player-card">
          <div className="stage-banner">
            <span style={{ fontWeight: 700, fontSize: "0.88rem" }}>{banner}</span>
            <span className={pillCls}>{pill}</span>
          </div>

          <div className="video-stage">
            <video
              ref={videoRef}
              className={S.stageType === "gif" ? "hidden" : ""}
              playsInline muted preload="auto"
              onTimeUpdate={() => P.onVideoTime()}
              onEnded={() => P.onVideoEnded()}
            />

            <div className={"gif-stage" + (S.stageType === "gif" ? "" : " hidden")}>
              {S.stageType === "gif" && st && (
                <>
                  <div className="gif-top-meta">
                    <span className="gear-badge">
                      {gym ? `🏢 ${st.gymNo} · ${st.difficulty}` : `🏠 ${getRecommendedWeightText(st, b, db.homeEquip)} · ${st.difficulty}`}
                    </span>
                  </div>
                  <div className="gif-frame-wrap">
                    {st.embedId ? (
                      <ClipPlayer st={st} />
                    ) : st.videoUrl ? (
                      <video key={st.videoUrl} src={st.videoUrl} autoPlay loop muted playsInline controls={false} style={{ width: "100%", borderRadius: 12, background: "#000" }} />
                    ) : (
                      <img src={S.imgSrc} alt={st.title} referrerPolicy="no-referrer" />
                    )}
                  </div>
                  <div className="gif-cue-bar">{st.cue || st.effect}</div>
                </>
              )}
            </div>

            {hudSt && (
              <div className="rep-hud">
                <div className="rep-hud-top">
                  <span className="rep-hud-title">{hudSt.title}</span>
                  <span className="rep-hud-count">{S.set}/{S.sets}세트 · {S.rep} / {hudSt.reps}{unit(hudSt)}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, (S.rep / hudSt.reps) * 100))}%` }} />
                </div>
              </div>
            )}

            {S.mode === "idle" && (
              <div className="overlay-panel">
                <div style={{ fontSize: "2rem" }}>🏋️‍♂️</div>
                <div style={{ fontSize: "1.05rem", fontWeight: 800 }}>
                  {(cat.id === S.todayCatId ? "📅 오늘 추천 · " : "") + `${cat.label} (${S.items.length}동작)`}
                </div>
                <p style={{ fontSize: "0.82rem", color: "var(--muted)", maxWidth: 270 }}>
                  1번 동작 미리보기 + {S.restDuration}초 기구 세팅 후 자동 시작됩니다. (동작마다 {S.sets}세트)
                </p>
                <button className="btn-primary" onClick={() => P.startFull()}>▶ 전체 루틴 시작하기</button>
              </div>
            )}

            {(S.mode === "rest" || S.mode === "prep") && (
              <div className="overlay-panel">
                <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--rest)" }}>{S.restHeader}</div>
                {S.thumb && (
                  <div className="preview-thumb-box"><img src={S.thumb} alt="다음 동작 미리보기" referrerPolicy="no-referrer" /></div>
                )}
                <div className="rest-circle">
                  <div className="rest-seconds">{Math.max(0, S.restRemaining)}</div>
                  <div className="rest-label">초 남음</div>
                </div>
                <div style={{ fontSize: "0.84rem", color: "#e2e8f0", fontWeight: 600, maxWidth: 290 }}>{S.nextPreview}</div>
                <div className="ctrl-group" style={{ justifyContent: "center" }}>
                  <button className="btn-rest" onClick={() => P.skipRest()}>{S.skipLabel}</button>
                  <button className="btn-secondary" onClick={() => P.addRest()}>+10초</button>
                </div>
              </div>
            )}

            {S.mode === "done" && (
              <div className="overlay-panel" style={{ padding: 14, gap: 8, overflowY: "auto" }}>
                <div style={{ fontSize: "1.8rem" }}>🎉</div>
                <div style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--accent)" }}>{S.done.title}</div>
                <p style={{ fontSize: "0.78rem", color: "var(--muted)", maxWidth: 290 }}>{S.done.subtitle}</p>
                <div style={{ width: "100%", maxWidth: 300, textAlign: "left", background: "var(--surface-2)", padding: 10, borderRadius: 12, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: "0.76rem", fontWeight: 700, marginBottom: 4, color: "var(--rest)" }}>📝 오늘 운동 메모 (좋았던 점 / 아쉬운 점)</div>
                  <textarea
                    rows={2} value={memo} onChange={(e) => setMemo(e.target.value)}
                    placeholder="예: 20kg 덤벨이 딱 적당했고, 마무리 스트레칭이 시원했다."
                    style={{ width: "100%", background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: 6, fontSize: "0.76rem", fontFamily: "inherit" }}
                  />
                  <button className="btn-primary" style={{ width: "100%", marginTop: 6, padding: 7, fontSize: "0.78rem" }} onClick={saveMemo}>
                    💾 오늘 운동 완료 기록 &amp; AI 피드백 저장
                  </button>
                </div>
                <div className="ctrl-group" style={{ justifyContent: "center" }}>
                  <button className="btn-secondary" onClick={() => P.restartRoutine()}>처음부터 다시</button>
                  {S.done.showNext && <button className="btn-secondary" onClick={() => P.nextSingle()}>다음 단계 ⏭</button>}
                </div>
              </div>
            )}
          </div>

          <div className="controls-bar">
            <button className="btn-secondary" disabled={!activeNow} onClick={() => P.togglePause()}>{S.paused ? "▶ 계속" : "⏸ 일시정지"}</button>
            <button className="btn-secondary" disabled={!(S.mode === "full" || S.mode === "single")} onClick={() => P.restartStage()}>↺ 다시</button>
            <button className="btn-secondary" disabled={!activeNow} onClick={() => P.skipStage()}>⏭ 다음</button>
            <select aria-label="재생 속도" value={String(S.speed)} onChange={(e) => P.setSpeed(e.target.value)}>
              <option value="0.75">0.75x</option>
              <option value="1">1.0x</option>
              <option value="1.25">1.25x</option>
            </select>
          </div>

          <div className="settings-row">
            <span>동작당 세트 수 (기본 4)</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <button type="button" className="btn-secondary" aria-label="세트 줄이기" disabled={S.sets <= 1} onClick={() => P.setSets(S.sets - 1)}>−</button>
              <strong style={{ minWidth: 44, textAlign: "center" }}>{S.sets}세트</strong>
              <button type="button" className="btn-secondary" aria-label="세트 늘리기" disabled={S.sets >= 10} onClick={() => P.setSets(S.sets + 1)}>＋</button>
            </span>
          </div>
          <div className="settings-row">
            <span>최초 기구 세팅 · 세트/동작 사이 대기 시간</span>
            <select value={String(S.restDuration)} onChange={(e) => P.setRestDuration(e.target.value)}>
              <option value="15">15초</option>
              <option value="20">20초</option>
              <option value="30">30초 (기본)</option>
              <option value="45">45초</option>
              <option value="60">60초</option>
            </select>
          </div>
        </section>

        <section className="routine-card">
          <div className="routine-header">
            <h2>{listTitle}</h2>
            <span className="overall-progress">{doneInList} / {S.items.length} 완료</span>
          </div>
          <div className="stage-list">
            {S.items.map((it, idx) => {
              const isActive = activeNow && st && st.id === it.id;
              const isDone = S.completedIds.has(it.id);
              return (
                <button key={it.id} type="button" className={"stage-item" + (isActive ? " active" : "") + (isDone ? " done" : "")} onClick={() => P.startFromList(idx)}>
                  <div className="stage-left">
                    <div className="stage-badge">{isDone ? "✓" : idx + 1}</div>
                    <div className="stage-info">
                      <div className="stage-name"><span>{it.title}</span><span className={"diff-tag " + it.difficulty}>{it.difficulty}</span></div>
                      <div className="stage-desc">{it.effect}</div>
                    </div>
                  </div>
                  <div className="stage-meta">
                    <span className="stage-reps">{it.reps}{unit(it)}</span>
                    {gym ? <span className="gym-num-tag">{it.gymNo}</span> : <span className="stage-gear-tag">{getRecommendedWeightText(it, b, db.homeEquip)}</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {cloudMember && <GymBar />}
          {!cloudMember && <div className="tip-box" style={{ marginTop: 10, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span>🎫 이용권: {me.expireDate}까지 ({me.feePaid ? "정상" : "미납"})</span>
            <button className="btn-amber" style={{ padding: "6px 11px", fontSize: "0.76rem" }} onClick={() => setCallOpen((o) => !o)}>🔔 직원 호출 / 메시지</button>
          </div>}
          {!cloudMember && callOpen && (
            <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, marginBottom: 6, color: "var(--rest)" }}>🔔 헬스장 직원 호출 메시지</div>
              <div style={{ display: "flex", gap: 6 }}>
                <input type="text" placeholder="예: 3번 기구 무게 조절 도와주세요!" style={{ flex: 1, minWidth: 0 }} value={callMsg} onChange={(e) => setCallMsg(e.target.value)} />
                <button className="btn-primary" style={{ padding: "7px 12px", fontSize: "0.78rem" }} onClick={sendCall}>전송</button>
              </div>
            </div>
          )}
          <div className="tip-box">
            💡 <strong>사용 팁:</strong> 1번 운동 시작 전과 다음 운동 전 <strong>30초(설정 가능) 미리보기</strong>로 동작과 기구 번호·적정 무게를 먼저 확인하고 세팅하세요!
          </div>
        </section>
      </div>
    </div>
  );
}
