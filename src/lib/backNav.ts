import { useCallback, useEffect, useRef } from "react";

export interface BackNavOpts<V extends string> {
  view: V;
  setView: (v: V) => void;
  onLeaveHint: () => void;
  onNavigate?: () => void;
}

// 휴대폰 뒤로가기 버튼으로 앱이 바로 꺼지지 않게, 화면(탭) 이동을 브라우저 기록에 남깁니다.
//  - 탭을 옮길 때마다 기록 추가 → 뒤로가기 = 이전 화면
//  - 맨 처음 화면에서 뒤로가기 = "한 번 더 누르면 종료" 안내, 2초 안에 한 번 더 누르면 종료
export function readInitialView<V extends string>(fallback: V): V {
  const s = window.history.state;
  return s && s.hg === "view" && s.view ? s.view : fallback;
}

export function useBackNav<V extends string>({ view, setView, onLeaveHint, onNavigate }: BackNavOpts<V>) {
  const viewRef = useRef(view);
  viewRef.current = view;
  const hintAt = useRef(0);
  const cb = useRef({ setView, onLeaveHint, onNavigate });
  cb.current = { setView, onLeaveHint, onNavigate };

  useEffect(() => {
    const st = window.history.state;
    if (!st || !st.hg) {
      // 맨 아래 "종료 직전" 기록을 깔고 그 위에 현재 화면 기록을 쌓음
      window.history.replaceState({ hg: "root" }, "");
      window.history.pushState({ hg: "view", view: viewRef.current }, "");
    }
    const onPop = (e: PopStateEvent) => {
      const s = e.state;
      if (s && s.hg === "view") {
        cb.current.setView(s.view);
        cb.current.onNavigate && cb.current.onNavigate();
        return;
      }
      // 종료 직전 기록에 도달
      const now = Date.now();
      if (now - hintAt.current < 2200) {
        window.history.back(); // 한 번 더 누름 → 앱/페이지에서 나감
        return;
      }
      hintAt.current = now;
      cb.current.onLeaveHint();
      window.history.pushState({ hg: "view", view: viewRef.current }, ""); // 앱 안에 머무르게 다시 쌓기
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 화면 이동: 같은 화면이면 기록을 쌓지 않음
  return useCallback((id: V) => {
    if (id !== viewRef.current) window.history.pushState({ hg: "view", view: id }, "");
    cb.current.setView(id);
  }, []);
}
