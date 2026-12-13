# 🏋️ 우리집 헬린이 · 홈트 & 헬스장 통합 루틴

Next.js · React · TypeScript · Tailwind CSS 로 만든 홈트레이닝 & 헬스장 운영 통합 웹앱입니다.
(이전 바닐라 JS 버전은 `legacy/` 폴더에 보관되어 있습니다.)

## 개발
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript 검사
npm run build      # out/ 정적 파일 생성 (output: "export")
```

## 폴더 구조
- `src/data/exercises.ts` : 운동 9개 카테고리 87종, 기본 헬스장 기구 데이터
- `src/lib/db.ts` : localStorage DB(`homet_platform_db_v2`), SHA-256, 비밀번호 정책, 통계/마크다운 계산
- `src/lib/player.ts` : 운동 타이머 엔진 (미리보기·휴식·반복 카운트)
- `src/app/` : Next.js App Router (layout · page · globals.css)
- `src/types.ts` : 공통 타입
- `src/components/` : 화면별 컴포넌트 (운동·통계·식단·내 상태·프로필·지점운영·사이트정보)
- `public/assets/` : 스트레칭 영상(MP4), 시범 사진

## GitHub Pages 배포 (자동)
1. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 선택합니다.
2. `main` 에 push 하면 `.github/workflows/deploy.yml` 이 빌드·배포합니다.
3. `https://yoonjoonan.github.io/uri-home-gym/` 에서 확인합니다.

## 로그인·권한 (admin / 사장님 / 알바 / 회원)
[docs/SETUP_SUPABASE.md](docs/SETUP_SUPABASE.md) 를 따라 Supabase 를 연결하면 서버 인증(MFA 포함)과 권한이 활성화됩니다.
연결하지 않으면 기존 로컬 체험 모드로 동작합니다.

> 로그인하면 운동 기록·메모·설정과 지점 운영(회원권·출석·출퇴근·직원 호출)이 서버에 저장됩니다. (SQL 001~004 실행 필요)
