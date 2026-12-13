import { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { ROLE_LABEL, supabase } from "../lib/supabase";
import ExerciseManager from "./ExerciseManager";
import AiOps from "./AiOps";

// ---------------------------------------------------------------
// 관리자 콘솔: 회원 조회, 사장님 지정/회수
// ---------------------------------------------------------------
interface Row { id: string; nickname: string; role: string; branch_id?: string | null; created_at?: string }

function Console() {
  const { toast } = useApp();
  const [rows, setRows] = useState<Row[]>([]);
  const [branches, setBranches] = useState<Record<string, { name: string }>>({});
  const [q, setQ] = useState("");
  const [branchName, setBranchName] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const [p, r, b] = await Promise.all([
      supabase.from("profiles").select("id, nickname, created_at").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role, branch_id"),
      supabase.from("branches").select("id, name, owner_id")
    ]);
    if (p.error || r.error) return toast("회원 목록을 불러오지 못했습니다. (MFA 인증 상태를 확인하세요)");
    const roleMap = Object.fromEntries((r.data || []).map((x) => [x.user_id, x]));
    setBranches(Object.fromEntries((b.data || []).map((x) => [x.id, x])));
    setRows((p.data || []).map((x) => ({ ...x, role: roleMap[x.id]?.role || "member", branch_id: roleMap[x.id]?.branch_id })));
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  async function assign(u: Row) {
    const name = (branchName[u.id] || "").trim();
    if (!name) return toast("지점명을 입력해 주세요.");
    const { error } = await supabase.rpc("admin_assign_owner", { p_user: u.id, p_branch_name: name });
    if (error) return toast("지정 실패: " + error.message);
    toast(`${u.nickname}님을 '${name}' 사장님으로 지정했습니다.`);
    load();
  }
  async function revoke(u: Row) {
    if (!confirm(`${u.nickname}님의 사장님 권한을 회수할까요?`)) return;
    const { error } = await supabase.rpc("admin_revoke_owner", { p_user: u.id });
    if (error) return toast("회수 실패: " + error.message);
    toast("사장님 권한을 회수했습니다.");
    load();
  }

  async function resetMfa(u: Row) {
    if (!confirm(`${u.nickname}님의 OTP를 초기화할까요?\n본인 확인(전화 등)을 마친 뒤에만 진행하세요. 이 계정은 즉시 로그아웃되고 다음 로그인 때 OTP를 새로 등록해야 합니다.`)) return;
    const { error } = await supabase.rpc("reset_user_mfa", { p_user: u.id });
    if (error) return toast("초기화 실패: " + error.message);
    toast(`${u.nickname}님의 OTP를 초기화했습니다.`);
  }

  const list = rows.filter((x) => x.nickname.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="panel-card">
      <div className="routine-header">
        <h2>👥 전체 회원 · 사장님 지정</h2>
        <input placeholder="닉네임 검색" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 180 }} />
      </div>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "6px 0 10px" }}>
        일반회원만 사장님으로 지정할 수 있으며, 지정 시 새 지점이 만들어집니다. 지정된 사장님은 자기 지점의 알바를 직접 등록합니다.
      </p>
      <div className="stage-list">
        {list.length === 0 && <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>표시할 회원이 없습니다.</div>}
        {list.map((u) => (
          <div className="stage-item" key={u.id} style={{ gap: 8, flexWrap: "wrap" }}>
            <div>
              <div className="stage-name">{u.nickname} <span className="stage-gear-tag">{ROLE_LABEL[u.role]}</span></div>
              <div className="stage-desc">{u.branch_id && branches[u.branch_id] ? `지점: ${branches[u.branch_id].name}` : "소속 지점 없음"}</div>
            </div>
            {u.role === "member" && (
              <div style={{ display: "flex", gap: 6 }}>
                <input placeholder="지점명" value={branchName[u.id] || ""} onChange={(e) => setBranchName({ ...branchName, [u.id]: e.target.value })} style={{ width: 130, padding: "5px 8px", fontSize: "0.8rem" }} />
                <button className="btn-amber" style={{ padding: "6px 10px", fontSize: "0.76rem" }} onClick={() => assign(u)}>사장님 지정</button>
              </div>
            )}
            {u.role === "owner" && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button className="btn-secondary" onClick={() => resetMfa(u)}>OTP 초기화</button>
                <button className="btn-secondary" style={{ color: "#fca5a5" }} onClick={() => revoke(u)}>사장님 회수</button>
              </div>
            )}
            {u.role === "staff" && <button className="btn-secondary" onClick={() => resetMfa(u)}>OTP 초기화</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminView() {
  return (
    <div className="view-section active">
      <div className="panel-card" style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: "1.05rem" }}>🛡️ 관리자(마스터) 콘솔</h2>
        <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 4 }}>
          관리자 권한은 서버(DB)에서만 부여되며, Google OTP 2단계 인증을 통과해야 동작합니다.
        </p>
      </div>
      <AiOps />
      <ExerciseManager scope="global" />
      <Console />
    </div>
  );
}
