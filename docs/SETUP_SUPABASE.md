# Supabase 설정 가이드 (admin / 사장님 / 알바 / 회원)

권한은 화면이 아니라 **DB(RLS + 서버 함수)** 가 강제합니다. 설정하지 않으면 앱은 기존 "로컬 체험 모드"로만 동작합니다.

## 1. 프로젝트 만들기
1. https://supabase.com 에서 가입 → **New project** (리전: Northeast Asia/Seoul 권장).
2. 프로젝트 생성 후 **Project Settings → API** 에서 두 값을 확인합니다.
   - `Project URL`
   - `anon public` key  ← 브라우저 공개용 키(안전). **`service_role` key 는 절대 앱/GitHub 에 넣지 마세요.**

## 2. DB 구조·권한 적용
**SQL Editor** 에서 아래 두 파일을 **순서대로** 각각 붙여넣고 **Run** 합니다.
1. `supabase/migrations/001_init.sql` — 테이블·RLS·권한 함수
2. `supabase/migrations/002_staff_owner_mfa.sql` — 사장님·알바도 Google OTP 필수
3. `supabase/migrations/003_user_data.sql` — 운동 기록·메모·내 설정 서버 저장 (본인만 접근, RLS)
(로컬 Postgres 로 30개 공격 시나리오 테스트를 통과한 스크립트입니다.)

## 3. Auth 보안 설정 (Authentication → Settings)
- **Confirm email**: ON (이메일 인증 후 로그인)
- **Minimum password length**: 8 이상
- **Multi-factor (TOTP)**: Enabled — 관리자 2단계 인증에 필수
- **Site URL**: `https://yoonjoonan.github.io/uri-home-gym/` , Redirect URLs 에도 같은 주소 추가
- (선택) CAPTCHA, 로그인 시도 rate limit 설정

## 4. 앱에 연결 (GitHub)
저장소 **Settings → Secrets and variables → Actions → Variables** 에 추가:
- `VITE_SUPABASE_URL` = Project URL  (Next.js 빌드가 이 이름을 그대로 읽습니다. `NEXT_PUBLIC_SUPABASE_URL` 도 가능)
- `VITE_SUPABASE_ANON_KEY` = anon public key  (`NEXT_PUBLIC_SUPABASE_ANON_KEY` 도 가능)

그 후 `main` 에 push(또는 Actions 에서 *Run workflow*) 하면 연결된 상태로 배포됩니다.
로컬 개발은 `.env.example` 을 `.env.local` 로 복사해 값을 넣습니다.

## 5. 첫 admin(마스터) 만들기 — 앱에서는 만들 수 없습니다
1. 앱에서 admin 으로 쓸 이메일로 **일반 회원가입**하고 이메일 인증을 완료합니다.
2. Supabase **SQL Editor** 에서 한 번만 실행합니다 (대시보드 접근 = 최고 권한이 곧 admin 의 신원 증명):
```sql
update public.user_roles set role = 'admin'
 where user_id = (select id from auth.users where email = '관리자이메일@example.com');
```
3. 앱에 다시 로그인 → **Google OTP 등록 화면**이 나옵니다. Google Authenticator 앱으로 QR 을 스캔하고 6자리 코드를 입력하세요.
   이후 로그인할 때마다 OTP 코드가 필요하며, OTP 를 통과해야만 **🛡️ 관리자** 탭(회원 조회/사장님 지정)이 동작합니다.

## 6. Google OTP 정책 (admin · 사장님 · 알바 공통)
- 대상: `admin`, `owner`(사장님), `staff`(알바). 일반회원은 OTP 없이 이메일+비밀번호만 사용.
- 역할이 부여된 뒤 **처음 로그인하면 OTP 등록 화면**이 나오고, 등록 전에는 앱을 사용할 수 없습니다.
- 서버(DB)도 OTP 미완료 토큰이면 해당 권한 기능을 모두 거부합니다 (화면 우회 불가).
- **폰 분실/OTP 재설정**: Supabase SQL Editor 에서 해당 계정의 등록을 삭제하면 다음 로그인 때 재등록됩니다.
```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = '대상이메일@example.com');
```
- 권장: 관리자는 OTP 등록 시 시크릿 키(QR 아래 문자열)를 안전한 곳에 백업해 두세요.

## 7. 사장님 등록 흐름
1. 사장님이 될 사람이 일반 회원가입.
2. admin 이 **🛡️ 관리자** 탭에서 닉네임 검색 → 지점명 입력 → **사장님 지정** (지점이 함께 생성됨).
3. 사장님은 **🏢 지점·운영 → 사장님** 에서 지점 공지 수정, 닉네임으로 알바 등록/해제.

## 보안 요약
| 위협 | 방어 |
|---|---|
| 가입 정보에 `role: admin` 끼워넣기 | 가입 트리거가 메타데이터 role 을 무시, 항상 member |
| 개발자 도구로 내 role 수정 | `user_roles` 클라이언트 쓰기 권한 없음(조회만) |
| 관리자·사장님·알바 비밀번호 유출 | Google OTP(aal2) 없으면 해당 권한 함수·조회 모두 거부 |
| 사장님이 다른 지점/관리자 건드림 | RLS 로 자기 지점만, 일반회원만 알바 지정 가능 |
| 비로그인 조회 | anon 은 테이블 접근 불가 (닉네임 중복확인 함수만 허용) |

## 아직 서버로 옮기지 않은 것 (다음 단계)
운동 기록·신체정보·출퇴근·직원 호출·회원 이용권 연장은 아직 각자 기기의 localStorage 입니다.
다음 단계에서 테이블(RLS 포함)로 옮겨 기기 간 동기화와 지점 단위 공유를 구현합니다.

## 004 — 지점 운영(회원권·출석·출퇴근·직원 호출)
`supabase/migrations/004_gym_ops.sql` 을 SQL Editor 에서 실행하세요. (001~003 이후, 여러 번 실행해도 안전)

## 005 — OTP 분실 복구
`supabase/migrations/005_mfa_reset.sql` 을 SQL Editor 에서 실행하세요. (001~004 이후, 여러 번 실행해도 안전)

- **알바가 OTP 를 잃어버렸을 때**: 사장님이 `지점·운영` 화면의 알바 목록에서 `OTP 초기화`.
- **사장님·알바가 잃어버렸을 때**: 관리자가 `관리자` 화면에서 `OTP 초기화`.
- 초기화하면 그 계정은 즉시 로그아웃되고, 다음 로그인 때 OTP 를 새로 등록합니다. 반드시 전화 등으로 본인 확인 후 진행하세요.
- **관리자 본인**이 OTP 를 잃어버렸을 때(앱에서는 불가): Supabase 대시보드 → Authentication → Users → 해당 계정 → Factors 에서 TOTP 를 삭제한 뒤 다시 로그인해 새로 등록하세요.
- 모든 초기화는 `mfa_reset_log` 표에 기록됩니다.

## 006 — 영상으로 운동 등록
`supabase/migrations/006_custom_exercises.sql` 을 SQL Editor 에서 실행하세요. (001~005 이후, 여러 번 실행해도 안전)

- **관리자**: `관리자` 화면 → `영상으로 운동 등록` → 전체 회원에게 표시.
- **사장님**: `지점·운영` 화면(사장님 모드) → `영상으로 운동 등록` → 우리 지점 회원·알바에게만 표시.
- 유튜브 주소를 붙여넣고 카테고리·이름·횟수를 입력하면, 앱 안에서 영상이 자동 재생되는 운동이 됩니다(횟수 세기·휴식·기록 동일). 링크는 회원에게 보이지 않습니다.
- 영상은 유튜브 "공개" 또는 "일부 공개"여야 재생됩니다. 퍼가기가 막힌 영상은 재생되지 않습니다.
- 등록한 운동은 해당 카테고리 루틴에 매번 최대 2개까지 우선 포함됩니다.

## 008 — 영상 구간 지정
`supabase/migrations/008_exercise_clip.sql` 을 SQL Editor 에서 실행하세요. (006 이후, 여러 번 실행해도 안전)
운동 등록 때 시작·끝 시간(예: 1:05 ~ 2:10)을 넣으면 그 구간만 반복 재생되는 운동이 됩니다.

## 007 — AI 기능 (코치 · 운영 도우미 · 영상 정보 채우기)
1. SQL Editor 에서 `supabase/migrations/007_ai_quota.sql` 실행 (하루 사용 한도 표).
2. Anthropic 콘솔(console.anthropic.com)에서 API 키 발급 → **본인이 직접** Supabase 대시보드
   `Edge Functions → Secrets` 에 이름 `ANTHROPIC_API_KEY` 로 저장합니다. (키는 채팅·저장소·GitHub 에 절대 붙여넣지 마세요)
3. 대시보드 `Edge Functions → Deploy a new function(Via Editor)` 에서 이름을 `ai-coach` 로 만들고
   `supabase/functions/ai-coach/index.ts` 내용을 붙여넣어 Deploy. (JWT 검증은 기본값 ON 유지)
4. 하루 한도: 일반회원 10회, 알바 30회, 사장님 40회, 관리자 60회 (한국 시간 기준). 비용은 Anthropic 사용량에 따라 청구됩니다.

- **A. AI 운동 코치**(통계 화면): 오늘의 루틴 추천, 주간 리포트, 운동 질문. 이름·이메일은 보내지 않습니다.
- **B. AI 운영 도우미**(사장님·관리자): 운영 요약, 공지 문구. 지점 통계만 서버가 직접 조회해 보냅니다(회원 이름 제외).
- **C. 영상 정보 채우기**(운동 등록): 유튜브 제목을 참고해 이름·효과·안내 초안 작성. AI 는 영상을 직접 보지 못하므로 확인·수정이 필요합니다.

## 009·010 — 영상 파일 업로드 (졸라맨 등 직접 만든 mp4)
- 관리자·사장님이 `영상으로 운동 등록`에서 `📁 영상 파일 올리기`로 mp4/webm(50MB 이하)를 올리면 운동이 됩니다. 소리 없이 자동 반복 재생되며, 횟수·세트·휴식·기록은 기존 운동과 같습니다.
- 저장소(Supabase Storage)는 읽기는 공개 주소(추측 불가능한 파일명), 업로드·삭제는 OTP 통과한 관리자/사장님만 가능합니다. 무료 플랜 저장 용량은 1GB입니다.

## 한 번에 실행하기
이미 001~006, 008 을 실행하셨다면 **`supabase/RUN_PENDING.sql` 한 파일**(007+009+010)만 SQL Editor 에 통째로 붙여넣고 Run 하면 됩니다.
처음 설치하는 경우에는 001 → 006 → 008 을 차례로 실행한 뒤 RUN_PENDING.sql 을 실행하세요.

## 011 — 인바디 기록 · 사진 인식
- `supabase/RUN_PENDING.sql`(007+009+010+011)을 실행하면 인바디 기록 표까지 만들어집니다. 본인만 조회·수정·삭제할 수 있고 관리자도 볼 수 없습니다.
- `내 상태 → 인바디 결과 등록`에서 직접 입력하거나, 결과지 사진을 올리면 AI가 숫자를 읽어 채웁니다(확인 후 저장). 사진 인식은 AI 설치(위 007 절차)가 필요하며, **`ai-coach` 함수를 최신 `index.ts`로 다시 Deploy** 해야 합니다.
- 사진은 저장하지 않고 인식 요청에만 쓰입니다(긴 변 1400px로 줄여 전송).
- 해석 기준(인바디 공개 가이드): BMI 18.5~24.99, 체지방률 남 10~20% / 여 18~28%, 내장지방 면적 100cm² 이하, 세포외수분비 0.390 이하.

## 012 — Gemini 로 모션(졸라맨) 영상 자동 생성
유튜브 주소를 넣으면 **Gemini 가 영상 속 동작을 분석**하고 **Veo 가 졸라맨 모션 영상을 만들어** 운동으로 등록할 수 있습니다.
(`관리자/사장님 → 영상으로 운동 등록 → 🤖 AI 모션 생성`)

설치 순서 (직접 하셔야 합니다. 구글 계정 아이디·비밀번호는 앱이나 저에게 알려주지 않아도 됩니다)
1. SQL: `supabase/RUN_PENDING.sql` 실행 (012 포함).
2. Gemini API 키: aistudio.google.com 에 본인 구글 계정으로 로그인 → `Get API key` 로 키 생성.
   영상 생성(Veo)은 **유료 결제(Billing) 연결**이 필요합니다. 요금은 생성 영상 길이(초)당 부과되며, 1건에 대략 1달러 안팎입니다. 정확한 금액은 Google 공식 요금표를 확인하세요.
3. Supabase 대시보드 → Edge Functions → Secrets 에 `GEMINI_API_KEY` 로 직접 저장. (키는 채팅·GitHub 에 올리지 마세요)
4. Edge Functions → 새 함수 `ai-motion` 을 만들고 `supabase/functions/ai-motion/index.ts` 내용을 붙여넣어 Deploy.
5. (선택) Google 이 모델 이름을 바꾸면 Secrets 의 `GEMINI_ANALYZE_MODEL`(기본 `gemini-2.5-flash`), `GEMINI_VIDEO_MODEL`(기본 `veo-3.1-fast-generate-preview`)로 바꿀 수 있습니다.

안전장치: 관리자·사장님(OTP)만 사용 · 하루 생성 한도(관리자 6회, 사장님 3회) · 생성 전 요금 안내 확인 · 안전 필터에 걸리면 안내 · 만든 영상은 내 폴더에만 저장.
