import InstallCard from "./InstallCard.jsx";

export default function InfoView() {
  return (
    <div className="view-section active">
      <InstallCard />
      <div className="panel-card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>ℹ️ 이 운동 사이트 정보</h2>
        <p style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: 12 }}>
          <strong>운동을 시작하는 헬린이</strong>와 <strong>오늘 운동 뭘 할까 고민이 필요할 때</strong>, 내 신체 정보와 근력(인바디)을 기록하고 알맞은 무게·기구로 바로 따라 할 수 있도록 만든 개인 맞춤형 홈트·헬스장 통합 루틴 사이트입니다.
        </p>
        <div className="grid-2">
          <div className="stat-box">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>🏠 홈트 &amp; 🏢 헬스장 완벽 연계</div>
            <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>집에 있는 무게조절 덤벨(10·20·30kg), 폼롤러, 매트를 한 번만 저장해 쓰거나, 헬스장 기구에 번호(#01~#08)를 붙여 다음 기구로 바로 이동하며 운동할 수 있습니다.</div>
          </div>
          <div className="stat-box">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>⏱️ 30초 미리보기 &amp; 자동 기록</div>
            <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>1번 동작 시작 전과 다음 동작 전 30초(설정 가능) 미리보기로 자세와 기구를 먼저 세팅하고, 완료 시 칼로리·가상 근성장량 통계와 맞춤 식단·쇼핑까지 한 번에 연결됩니다.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
