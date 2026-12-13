import { CATEGORIES } from "../data/exercises.js";
import { ensureAudio, playTone } from "./audio.js";
import { getRecommendedWeightText, pickRandom5ByDifficulty, pickRandom5ForCategory, shuffleArray } from "./db.js";

export const TODAY_DAY = new Date().getDay();

export function getDefaultCategoryId() {
  const match = CATEGORIES.find((c) => c.dayIndex === TODAY_DAY);
  return match ? match.id : "stretch";
}

const isPlaying = (m) => m === "full" || m === "single";
export const isActiveMode = (m) => m === "full" || m === "single" || m === "rest" || m === "prep";

/**
 * 운동 플레이어 엔진 (타이머 · 반복 카운트 · 휴식/미리보기).
 * 상태(S)는 엔진 안에서 직접 바꾸고, 값이 바뀔 때마다 notify() 로 React 에 다시 그리도록 알립니다.
 * getDeps() => { db, video(HTMLVideoElement|null), onRoutineDone(items), onSingleDone(item) }
 */
export function createPlayer(getDeps, notify) {
  const todayCatId = getDefaultCategoryId();
  const S = {
    todayCatId,
    activeCatId: todayCatId,
    items: [],
    mode: "idle", // idle | prep | full | single | rest | done
    isFullRoutine: false,
    isAllMode: false,
    activeDiffFilter: null,
    idx: 0,
    rep: 0,
    midCounted: false,
    paused: false,
    soundEnabled: true,
    speed: 1,
    restDuration: 30,
    restRemaining: 30,
    completedIds: new Set(),
    stageType: null, // "video" | "gif" | null
    imgSrc: "",
    restHeader: "🏋️ 1번 동작 미리보기 · 기구 세팅 시간",
    skipLabel: "바로 시작 ⏭",
    nextPreview: "다음 동작 준비 중",
    thumb: null,
    done: { title: "루틴 완료!", subtitle: "마지막 마무리 스트레칭을 꼭 진행해 주세요!", showNext: false }
  };

  let restTimerId = null;
  let rafId = null;
  let frameIdx = 0;

  const tone = (...a) => { if (S.soundEnabled) playTone(...a); };
  const chime = (freqs) => freqs.forEach((f, i) => setTimeout(() => tone(f, 0.16, "triangle", 0.14), i * 110));
  const bump = () => notify();
  const video = () => getDeps().video;
  const activeCat = () => CATEGORIES.find((c) => c.id === S.activeCatId) || CATEGORIES[0];

  function equipLabel(st) {
    const { db } = getDeps();
    return db.envMode === "gym" ? st.gymNo || "#04 프리웨이트 존" : getRecommendedWeightText(st, db.body);
  }

  function clearTimers() {
    if (restTimerId) { clearInterval(restTimerId); restTimerId = null; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function thumbOf(st) {
    return st.frames && st.frames.length > 0 ? st.frames[0] : st.gifUrl || null;
  }

  function selectCategory(catId) {
    clearTimers();
    video()?.pause();
    S.activeCatId = catId;
    S.isAllMode = false;
    S.activeDiffFilter = null;
    S.mode = "idle";
    S.paused = false;
    S.items = pickRandom5ForCategory(activeCat());
    S.idx = 0;
    S.rep = 0;
    bump();
  }

  function runRepTimerLoop(st) {
    const stepMs = (st.repMs || 2000) / S.speed;
    let startTs = performance.now();
    let elapsedPaused = 0;

    function tick(now) {
      if (!isPlaying(S.mode)) return;
      if (S.paused) {
        startTs = now - elapsedPaused;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - startTs;
      elapsedPaused = elapsed;
      const completedReps = Math.floor(elapsed / stepMs);

      let changed = false;
      if (st.frames && st.frames.length > 1) {
        const phase = (elapsed % stepMs) / stepMs;
        const f = phase < 0.5 ? 0 : 1;
        if (f !== frameIdx) { frameIdx = f; S.imgSrc = st.frames[f]; changed = true; }
      }
      const displayRep = Math.min(st.reps, completedReps + 1);
      if (displayRep !== S.rep) {
        S.rep = displayRep;
        tone(440, 0.04, "sine", 0.05);
        changed = true;
      }
      if (changed) bump();

      if (completedReps >= st.reps) {
        finishCurrentStage();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function startStage(index, isFull) {
    clearTimers();
    S.idx = index;
    S.isFullRoutine = isFull;
    S.mode = isFull ? "full" : "single";
    S.rep = 1;
    S.midCounted = false;
    S.paused = false;
    const st = S.items[index];
    tone(587.33, 0.12, "triangle", 0.13);

    const v = video();
    if (st.type === "video") {
      S.stageType = "video";
      bump();
      if (v) {
        v.src = st.src;
        v.playbackRate = S.speed;
        v.currentTime = 0;
        v.play().catch(() => {});
      }
    } else {
      v?.pause();
      S.stageType = "gif";
      frameIdx = 0;
      S.imgSrc = st.frames && st.frames.length > 0 ? st.frames[0] : st.gifUrl;
      bump();
      runRepTimerLoop(st);
    }
  }

  function countdown(onZero) {
    restTimerId = setInterval(() => {
      if (S.paused) return;
      S.restRemaining -= 1;
      if (S.restRemaining > 0 && S.restRemaining <= 3) tone(784, 0.08, "sine", 0.1);
      if (S.restRemaining <= 0) {
        clearTimers();
        onZero();
      }
      bump();
    }, 1000);
  }

  function startPrepThenRoutine() {
    clearTimers();
    video()?.pause();
    S.idx = 0;
    S.isFullRoutine = true;
    S.mode = "prep";
    S.paused = false;
    S.restRemaining = S.restDuration;
    const first = S.items[0];
    S.restHeader = `🧘 스트레칭 후 시작! · 1번 기구 세팅 (${S.restDuration}초)`;
    S.skipLabel = "세팅 완료 · 바로 시작 ⏭";
    S.thumb = thumbOf(first);
    S.nextPreview = `1번: ${first.title} (${first.reps}${first.unit || "회"}) · ${equipLabel(first)}`;
    chime([440, 554.37]);
    bump();
    countdown(() => startStage(0, true));
  }

  function startRestBeforeNext(nextIndex) {
    clearTimers();
    video()?.pause();
    S.mode = "rest";
    S.paused = false;
    S.restRemaining = S.restDuration;
    const next = S.items[nextIndex];
    S.restHeader = getDeps().db.envMode === "gym" ? "🏢 다음 기구 이동 & 미리보기" : "잠시 숨 고르기 · 다음 동작 미리보기";
    S.skipLabel = "휴식 건너뛰기 ⏭";
    S.thumb = thumbOf(next);
    S.nextPreview = `다음: ${next.title} (${next.reps}${next.unit || "회"}) · ${equipLabel(next)}`;
    chime([523.25, 659.25]);
    bump();
    countdown(() => startStage(nextIndex, true));
  }

  function finishCurrentStage() {
    clearTimers();
    const st = S.items[S.idx];
    S.completedIds.add(st.id);
    const hasNext = S.idx < S.items.length - 1;
    if (S.isFullRoutine && hasNext) {
      startRestBeforeNext(S.idx + 1);
      return;
    }
    video()?.pause();
    S.mode = "done";
    chime([523.25, 659.25, 783.99, 1046.5]);
    if (S.isFullRoutine) {
      getDeps().onRoutineDone(S.items);
      S.done = {
        title: S.activeDiffFilter ? `🎉 ${S.activeDiffFilter} 5종 완주!` : "오늘의 루틴 완료!",
        subtitle: `${S.items.length}개 동작 완료! [📊 통계] 탭에서 소모 칼로리와 근성장량을 확인해 보세요.`,
        showNext: false
      };
    } else {
      getDeps().onSingleDone(st);
      S.done = {
        title: "동작 완료!",
        subtitle: `${st.title} (${st.reps}${st.unit || "회"}) 완료 · 통계에 기록되었습니다.`,
        showNext: hasNext
      };
    }
    bump();
  }

  const api = {
    S,
    equipLabel,
    activeCat,
    selectCategory,
    startFromList(i) { ensureAudio(); startStage(i, false); },
    startFull() { ensureAudio(); S.isAllMode = false; startPrepThenRoutine(); },
    startAll10() {
      ensureAudio();
      S.activeDiffFilter = null;
      S.isAllMode = true;
      const allWeek = CATEGORIES.filter((c) => c.dayIndex !== null).flatMap((c) => c.items);
      S.items = shuffleArray(allWeek).slice(0, 10);
      startPrepThenRoutine();
    },
    reroll() {
      ensureAudio();
      S.activeDiffFilter = null;
      S.isAllMode = false;
      S.items = pickRandom5ForCategory(activeCat());
      S.mode = "idle";
      bump();
    },
    startDifficulty(diff) {
      ensureAudio();
      S.activeDiffFilter = diff;
      S.isAllMode = false;
      S.items = pickRandom5ByDifficulty(activeCat(), diff);
      startPrepThenRoutine();
    },
    restartRoutine() {
      ensureAudio();
      if (S.isFullRoutine) startPrepThenRoutine();
      else startStage(S.idx, false);
    },
    nextSingle() {
      ensureAudio();
      if (S.idx < S.items.length - 1) startStage(S.idx + 1, false);
    },
    togglePause() {
      ensureAudio();
      S.paused = !S.paused;
      const st = S.items[S.idx];
      if (isPlaying(S.mode) && st && st.type === "video") {
        if (S.paused) video()?.pause(); else video()?.play().catch(() => {});
      }
      bump();
    },
    restartStage() { ensureAudio(); startStage(S.idx, S.isFullRoutine); },
    skipStage() {
      ensureAudio();
      if (S.mode === "prep") { clearTimers(); startStage(0, true); }
      else if (S.mode === "rest") { clearTimers(); startStage(S.idx + 1, true); }
      else if (S.idx < S.items.length - 1) startStage(S.idx + 1, S.isFullRoutine);
      else finishCurrentStage();
    },
    skipRest() {
      ensureAudio();
      const wasPrep = S.mode === "prep";
      clearTimers();
      startStage(wasPrep ? 0 : S.idx + 1, true);
    },
    addRest() { S.restRemaining += 10; bump(); },
    toggleSound() {
      S.soundEnabled = !S.soundEnabled;
      if (S.soundEnabled) tone(523.25, 0.08, "sine", 0.1);
      bump();
    },
    setSpeed(v) {
      S.speed = parseFloat(v) || 1;
      const el = video();
      if (el) el.playbackRate = S.speed;
      bump();
    },
    setRestDuration(v) { S.restDuration = parseInt(v, 10) || 30; bump(); },
    onVideoTime() {
      const v = video();
      if (!isPlaying(S.mode) || !v) return;
      const st = S.items[S.idx];
      if (!st || st.type !== "video") return;
      if (st.repsPerCycle === 2 && !S.midCounted && v.duration > 0 && v.currentTime >= v.duration * 0.5) {
        S.midCounted = true;
        if (S.rep < st.reps) { S.rep += 1; tone(440, 0.04, "sine", 0.05); bump(); }
      }
    },
    onVideoEnded() {
      const v = video();
      if (!isPlaying(S.mode) || !v) return;
      const st = S.items[S.idx];
      if (!st || st.type !== "video") return;
      if (S.rep >= st.reps) {
        finishCurrentStage();
      } else {
        S.rep += 1;
        S.midCounted = false;
        tone(440, 0.04, "sine", 0.05);
        bump();
        v.currentTime = 0;
        v.playbackRate = S.speed;
        v.play().catch(() => {});
      }
    },
    dispose() { clearTimers(); }
  };

  S.items = pickRandom5ForCategory(activeCat());
  return api;
}
