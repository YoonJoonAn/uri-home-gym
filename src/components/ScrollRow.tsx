import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";

// 가로 스크롤 영역: 마우스 휠(세로 휠 → 가로), 마우스 드래그, 좌우 화살표, 터치 스와이프, 선택 항목 자동 중앙 정렬
export default function ScrollRow({ className = "", activeKey, children, label }: { className?: string; activeKey?: string | number; children?: ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const [can, setCan] = useState({ l: false, r: false });

  const check = useCallback(() => {
    const e = ref.current;
    if (!e) return;
    setCan({ l: e.scrollLeft > 4, r: e.scrollLeft + e.clientWidth < e.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const e = ref.current;
    if (!e) return;
    check();
    const ro = new ResizeObserver(check);
    ro.observe(e);
    // 세로 휠을 가로 이동으로 변환 (끝에 닿으면 페이지 스크롤은 그대로 통과)
    const onWheel = (ev: WheelEvent) => {
      if (Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) return;
      const max = e.scrollWidth - e.clientWidth;
      if (max <= 0) return;
      const next = e.scrollLeft + ev.deltaY;
      if ((ev.deltaY < 0 && e.scrollLeft <= 0) || (ev.deltaY > 0 && e.scrollLeft >= max)) return;
      ev.preventDefault();
      e.scrollLeft = Math.max(0, Math.min(max, next));
    };
    e.addEventListener("wheel", onWheel, { passive: false });
    return () => { ro.disconnect(); e.removeEventListener("wheel", onWheel); };
  }, [check]);

  // 선택된 항목이 보이도록 가운데로 이동
  useEffect(() => {
    const e = ref.current;
    const a = e && e.querySelector<HTMLElement>(".active");
    if (!a || !e) return;
    e.scrollTo({ left: a.offsetLeft - (e.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [activeKey]);

  function onPointerDown(ev: RPointerEvent) {
    if (ev.pointerType !== "mouse" || ev.button !== 0) return;
    const e = ref.current;
    if (!e) return;
    drag.current = { down: true, moved: false, x: ev.clientX, left: e.scrollLeft };
    const move = (m: PointerEvent) => {
      const d = drag.current;
      if (!d.down) return;
      const dx = m.clientX - d.x;
      if (Math.abs(dx) > 5) d.moved = true;
      if (d.moved) e.scrollLeft = d.left - dx;
    };
    const up = () => {
      drag.current.down = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setTimeout(() => { drag.current.moved = false; }, 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  const by = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div className="scroll-row-wrap">
      {can.l && <button type="button" className="sr-arrow left" aria-label="왼쪽으로 이동" onClick={() => by(-1)}>‹</button>}
      <div
        ref={ref}
        className={"scroll-row " + className}
        role="group"
        aria-label={label}
        onScroll={check}
        onPointerDown={onPointerDown}
        onClickCapture={(ev) => { if (drag.current.moved) { ev.stopPropagation(); ev.preventDefault(); } }}
      >
        {children}
      </div>
      {can.r && <button type="button" className="sr-arrow right" aria-label="오른쪽으로 이동" onClick={() => by(1)}>›</button>}
    </div>
  );
}
