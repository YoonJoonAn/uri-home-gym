import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { addDays } from "../lib/db.js";

function MemberPanel({ ga }) {
  const { db } = useApp();
  const me = ga.members[0];
  return (
    <div className="grid-2">
      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>🎫 내 회원권 · 회비 확인</h3>
        <div className="stat-box" style={{ fontSize: "0.84rem", lineHeight: 1.7 }}>
          지점: <strong>{ga.branchName}</strong><br />
          회원명: <strong>{db.currentUser || me.name}</strong><br />
          회비 상태: <strong>{me.feePaid ? "납부 완료" : "미납"}</strong><br />
          이용 가능일: <strong>{me.expireDate}</strong>까지
        </div>
      </div>
      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>🔔 직원 호출 내역</h3>
        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {ga.calls.length
            ? ga.calls.map((c, i) => <div key={i}>• [{c.time}] {c.msg} <strong>({c.done ? "처리완료" : "대기중"})</strong></div>)
            : "보낸 호출 메시지가 없습니다."}
        </div>
      </div>
    </div>
  );
}

function StaffPanel({ ga }) {
  const { update, toast } = useApp();
  const stamp = (kind) => {
    update((d) => { d.gymAdmin.attendance.unshift(`${kind} (${new Date().toLocaleString("ko-KR")})`); });
    toast(`${kind} 기록 완료!`);
  };
  return (
    <div className="grid-2">
      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>⏰ 알바 출근 · 퇴근 기록</h3>
        <div className="ctrl-group" style={{ marginBottom: 10 }}>
          <button className="btn-primary" onClick={() => stamp("출근")}>출근 체크</button>
          <button className="btn-secondary" onClick={() => stamp("퇴근")}>퇴근 체크</button>
        </div>
        <div className="tip-box" style={{ marginTop: 0 }}>
          {ga.attendance.length ? ga.attendance.slice(0, 6).map((a, i) => <div key={i}>• {a}</div>) : "출퇴근 기록이 없습니다."}
        </div>
      </div>
      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>📩 회원 호출 메시지 관리</h3>
        <div className="stage-list">
          {ga.calls.length === 0 && <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>대기 중인 호출 메시지가 없습니다.</div>}
          {ga.calls.map((c, idx) => (
            <div className="stage-item" key={idx}>
              <div><div className="stage-name">{c.msg}</div><div className="stage-desc">{c.sender} · {c.time}</div></div>
              <button className={c.done ? "btn-secondary" : "btn-primary"} onClick={() => update((d) => { d.gymAdmin.calls[idx].done = true; })}>
                {c.done ? "완료됨" : "처리완료"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OwnerPanel({ ga }) {
  const { update, toast } = useApp();
  const [branch, setBranch] = useState({ name: "", notice: "" });
  const [staff, setStaff] = useState({ id: "", shift: "", perm: true });
  const [eq, setEq] = useState({ no: "", name: "", guide: "" });

  return (
    <div className="grid-2">
      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>🏪 지점 &amp; 공지사항 등록</h3>
        <form className="form-grid" onSubmit={(e) => {
          e.preventDefault();
          update((d) => { d.gymAdmin.branchName = branch.name.trim(); d.gymAdmin.notice = branch.notice.trim(); d.gymName = d.gymAdmin.branchName; });
          toast("지점 및 공지사항이 저장되었습니다!");
        }}>
          <label className="form-field full">지점명<input type="text" placeholder="예: 수원 영통점" required value={branch.name} onChange={(e) => setBranch({ ...branch, name: e.target.value })} /></label>
          <label className="form-field full">공지사항<input type="text" placeholder="지점 공지 입력" required value={branch.notice} onChange={(e) => setBranch({ ...branch, notice: e.target.value })} /></label>
          <button type="submit" className="btn-primary full-btn">지점·공지 저장</button>
        </form>

        <h4 style={{ fontSize: "0.86rem", margin: "12px 0 6px" }}>🧑‍💼 알바 등록 &amp; 권한 부여</h4>
        <form className="form-grid" onSubmit={(e) => {
          e.preventDefault();
          update((d) => { d.gymAdmin.staffs.push({ id: staff.id.trim(), shift: staff.shift.trim(), perm: staff.perm }); });
          setStaff({ id: "", shift: "", perm: true });
          toast("알바 등록이 완료되었습니다!");
        }}>
          <label className="form-field">알바 아이디<input type="text" placeholder="staff01" required value={staff.id} onChange={(e) => setStaff({ ...staff, id: e.target.value })} /></label>
          <label className="form-field">출근시간<input type="text" placeholder="09:00~18:00" required value={staff.shift} onChange={(e) => setStaff({ ...staff, shift: e.target.value })} /></label>
          <label className="check-chip form-field full" style={{ flexDirection: "row" }}>
            <input type="checkbox" checked={staff.perm} onChange={(e) => setStaff({ ...staff, perm: e.target.checked })} /><span>공지·회원관리(+1일 연장) 권한 부여</span>
          </label>
          <button type="submit" className="btn-primary full-btn">알바 등록</button>
        </form>
        <div className="tip-box" style={{ marginTop: 8 }}>
          {ga.staffs.length
            ? ga.staffs.map((s, i) => <div key={i}>• <strong>{s.id}</strong> ({s.shift}) · 권한: {s.perm ? "공지·회원관리" : "기본"}</div>)
            : "등록된 알바가 없습니다."}
        </div>
      </div>

      <div className="panel-card">
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>🏋️ 지점 기구(번호·대수·운동법) &amp; 일반회원 관리</h3>
        <form className="form-grid" style={{ marginBottom: 10 }} onSubmit={(e) => {
          e.preventDefault();
          const no = eq.no.trim();
          update((d) => { d.gymMachines.push({ no, name: `${eq.name.trim()} - ${eq.guide.trim()}` }); });
          setEq({ no: "", name: "", guide: "" });
          toast(`${no} 기구가 등록되었습니다!`);
        }}>
          <label className="form-field">기구 번호<input type="text" placeholder="#15" required value={eq.no} onChange={(e) => setEq({ ...eq, no: e.target.value })} /></label>
          <label className="form-field">기구명 (대수)<input type="text" placeholder="케이블 크로스오버 (2대)" required value={eq.name} onChange={(e) => setEq({ ...eq, name: e.target.value })} /></label>
          <label className="form-field full">해당 지점 운동 방법<input type="text" placeholder="가슴 중앙 수축, 15회 3세트" required value={eq.guide} onChange={(e) => setEq({ ...eq, guide: e.target.value })} /></label>
          <button type="submit" className="btn-primary full-btn">지점 기구 등록</button>
        </form>
        <h4 style={{ fontSize: "0.86rem", margin: "8px 0 6px" }}>👥 일반회원 관리 (문제 발생 시 +1일 연장)</h4>
        <div className="stage-list">
          {ga.members.map((m, idx) => (
            <div className="stage-item" key={idx}>
              <div><div className="stage-name">{m.name}</div><div className="stage-desc">만료: {m.expireDate} · {m.feePaid ? "정상" : "만료"}</div></div>
              <button className="btn-amber" style={{ padding: "6px 10px", fontSize: "0.76rem" }} onClick={() => {
                update((d) => { d.gymAdmin.members[idx].expireDate = addDays(d.gymAdmin.members[idx].expireDate, 1); });
                toast(`${m.name} 이용권 +1일 연장 완료!`);
              }}>+1일 연장</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GymAdminView() {
  const { db, update } = useApp();
  const ga = db.gymAdmin;
  const setRole = (role) => update((d) => { d.gymAdmin.role = role; });
  return (
    <div className="view-section active">
      <div className="panel-card" style={{ marginBottom: 14 }}>
        <div className="routine-header">
          <h2>🏢 지점 · 운영 · 직원호출 관리 (2차 기획)</h2>
          <div className="env-switch">
            <button className={"env-btn" + (ga.role === "member" ? " active" : "")} onClick={() => setRole("member")}>🏋️ 일반회원</button>
            <button className={"env-btn" + (ga.role === "staff" ? " active" : "")} onClick={() => setRole("staff")}>🧑‍💼 알바</button>
            <button className={"env-btn" + (ga.role === "owner" ? " active" : "")} onClick={() => setRole("owner")}>👑 사장님</button>
          </div>
        </div>
        <div className="tip-box" style={{ marginTop: 0 }}>
          📢 <strong>[{ga.branchName}] 공지:</strong> {ga.notice}
        </div>
      </div>
      {ga.role === "member" && <MemberPanel ga={ga} />}
      {ga.role === "staff" && <StaffPanel ga={ga} />}
      {ga.role === "owner" && <OwnerPanel ga={ga} />}
    </div>
  );
}
