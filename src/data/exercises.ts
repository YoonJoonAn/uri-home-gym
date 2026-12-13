// 운동 데이터 (legacy/app.js 에서 이전)
import type { Category, GymMachine } from "../types";

export const CATEGORIES: Category[] = [
      {
        id: "mon_chest",
        dayIndex: 1,
        label: "월 · 가슴",
        desc: "가슴 풀(덤벨+맨몸 15종 중 랜덤 5개)",
        items: [
          { id: "mon_1", title: "덤벨 플로어 프레스", effect: "가슴 전체(대흉근) · 삼두근 기초", gear: "덤벨 20kg · 매트", gymNo: "#01 체스트 프레스", muscleGroup: "chest", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Press.gif", ytUrl: "https://www.youtube.com/watch?v=4BRlXJSCME8", repMs: 2200, cue: "매트에 등을 대고 무릎을 세운 뒤, 팔꿈치가 바닥에 닿을 때까지 내렸다가 가슴 힘으로 밀어 올리세요." },
          { id: "mon_2", title: "클로즈 그립 덤벨 프레스", effect: "가슴 안쪽 라인 · 삼두근 동시 자극", gear: "덤벨 10~20kg · 매트", gymNo: "#01 체스트 프레스", muscleGroup: "chest", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/10/Close-Grip-Dumbbell-Press.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=993s", repMs: 2100, cue: "양손의 덤벨을 가슴 위에서 서로 맞대어 꽉 누른 상태를 유지하며 수직으로 밀어 올리세요." },
          { id: "mon_3", title: "덤벨 플라이", effect: "가슴 근육 이완 및 볼륨감 형성", gear: "덤벨 10kg · 매트", gymNo: "#02 펙덱 플라이", muscleGroup: "chest", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Fly.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1143s", repMs: 2200, cue: "팔꿈치를 살짝 굽힌 채 큰 나무를 안듯 양옆으로 벌렸다가 가슴을 모으며 올라오세요." },
          { id: "mon_4", title: "덤벨 풀오버", effect: "윗가슴 · 흉곽 확장", gear: "덤벨 10~20kg · 매트", gymNo: "#03 인클라인 벤치", muscleGroup: "chest", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Pullover.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1293s", repMs: 2300, cue: "덤벨 하나를 양손으로 잡고 머리 뒤로 천천히 넘겼다가 가슴·등 힘으로 가슴 위까지 당겨오세요." },
          { id: "mon_5", title: "클로즈 그립 덤벨 푸쉬업", effect: "가슴 마무리 펌핑 · 코어 안정화", gear: "덤벨 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/08/Close-grip-Dumbbell-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 1900, cue: "덤벨 손잡이를 잡고 플랭크 자세에서 팔꿈치를 몸통에 붙여 내려갔다 힘껏 밀어 올리세요." },
          { id: "mon_6", title: "무릎 대고 푸쉬업", effect: "맨몸 가슴 입문 · 자세 안정화", gear: "맨몸 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/01/Kneeling-Push-up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 1800, cue: "무릎을 매트에 대고 몸통을 일직선으로 유지한 채 가슴이 바닥에 닿기 직전까지 내려갔다 올라오세요." },
          { id: "mon_7", title: "인클라인 푸쉬업", effect: "아랫가슴 · 부담 적은 맨몸 프레스", gear: "맨몸", gymNo: "#03 인클라인 벤치", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Incline-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 1800, cue: "침대나 소파·벤치에 손을 짚고 가슴을 쭉 펴며 내려갔다 밀어 올리세요." },
          { id: "mon_8", title: "힌두 푸쉬업 (파이크 투 코브라)", effect: "가슴·어깨·척추 유연성 동시 강화", gear: "맨몸 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "어려움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Pike-to-Cobra.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 2400, cue: "엉덩이를 든 자세에서 바닥을 스치듯 앞으로 밀고 들어가 상체를 세웠다 돌아오세요." },
          { id: "mon_9", title: "벽 푸쉬업 (가슴 입문)", effect: "관절 부담 없는 가슴 기초 프레스", gear: "맨몸", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Narrow-Grip-Wall-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 1700, cue: "벽을 짚고 서서 가슴이 벽에 가까워질 때까지 천천히 굽혔다 밀어내세요." },
          { id: "mon_10", title: "가벼운 덤벨 플로어 프레스 (10kg)", effect: "가슴 자극 감각 익히기", gear: "덤벨 10kg · 매트", gymNo: "#01 체스트 프레스", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Press.gif", ytUrl: "https://www.youtube.com/watch?v=4BRlXJSCME8", repMs: 2100, cue: "가벼운 덤벨로 가슴 수축에 집중하며 천천히 밀어 올리세요." },
          { id: "mon_11", title: "가벼운 덤벨 플라이 (10kg)", effect: "대흉근 스트레칭 입문", gear: "덤벨 10kg · 매트", gymNo: "#02 펙덱 플라이", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Fly.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1143s", repMs: 2100, cue: "무리가 가지 않는 범위에서 양팔을 벌려 가슴을 부드럽게 늘려주세요." },
          { id: "mon_12", title: "리버스 그립 덤벨 프레스", effect: "윗가슴 집중 자극", gear: "덤벨 10~20kg · 매트", gymNo: "#03 인클라인 벤치", muscleGroup: "chest", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Reverse-Grip-Dumbbell-Bench-Press.gif", ytUrl: "https://www.youtube.com/watch?v=4BRlXJSCME8", repMs: 2100, cue: "손바닥이 얼굴 쪽을 향하게 잡고 팔꿈치를 몸통에 붙여 밀어 올리세요." },
          { id: "mon_13", title: "디클라인 푸쉬업", effect: "윗가슴·어깨 고강도 맨몸 프레스", gear: "맨몸 · 매트", gymNo: "#03 인클라인 벤치", muscleGroup: "chest", difficulty: "어려움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2015/07/Decline-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 2000, cue: "발을 의자나 벤치 위에 올리고 가슴이 바닥에 닿기 직전까지 내려갔다 밀어 올리세요." },
          { id: "mon_14", title: "무릎 대고 가슴 열기 웜업", effect: "가슴·척추 웜업 (맨손 매트)", gear: "맨몸 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", frames: ["./assets/images/가슴1.jpg", "./assets/images/가슴2.jpg"], ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 2000, cue: "무릎을 매트에 대고 가슴을 활짝 열며 위를 바라봤다가 등을 둥글게 말아 돌아오세요." },
          { id: "mon_15", title: "매트 덤벨 스퀴즈 프레스", effect: "안쪽 가슴 집중 수축 (실전 폼)", gear: "덤벨 10~20kg · 매트", gymNo: "#01 체스트 프레스", muscleGroup: "chest", difficulty: "보통", reps: 15, unit: "회", type: "gif", frames: ["./assets/images/가슴3.jpg", "./assets/images/가슴4.jpg"], ytUrl: "https://www.youtube.com/watch?v=4BRlXJSCME8", repMs: 2100, cue: "매트에 누워 두 덤벨을 가슴 중앙에서 꽉 맞댄 채 위로 밀어 올렸다 내리세요." }
        ]
      },
      {
        id: "tue_back",
        dayIndex: 2,
        label: "화 · 등",
        desc: "등 풀(덤벨+맨몸+폼롤러 11종 중 랜덤 5개)",
        items: [
          { id: "tue_1", title: "벤트오버 덤벨 로우", effect: "등 전체(광배근 · 승모근 중부)", gear: "덤벨 20kg", gymNo: "#05 시티드 로우", muscleGroup: "back", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Bent-Over-Dumbbell-Row.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=18s", repMs: 2000, cue: "상체를 45도 숙여 허리를 편 상태에서 팔꿈치를 골반 쪽으로 당기며 날개뼈를 조여주세요." },
          { id: "tue_2", title: "덤벨 레니게이드 로우", effect: "등 좌우 밸런스 · 코어 동시 강화", gear: "덤벨 10kg · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "back", difficulty: "어려움", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/01/dumbbell-renegade-row-1.gif", ytUrl: "https://www.youtube.com/watch?v=JRR5OjWLikU", repMs: 1800, cue: "덤벨을 짚고 플랭크 자세를 잡은 뒤 골반이 흔들리지 않게 한 팔씩 번갈아 당겨주세요." },
          { id: "tue_3", title: "덤벨 루마니안 데드리프트", effect: "척추기립근 · 등 하부 · 햄스트링", gear: "덤벨 20~30kg", gymNo: "#06 랫풀다운/데드존", muscleGroup: "back", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Romanian-Deadlift.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=88s", repMs: 2400, cue: "무릎을 살짝 굽히고 엉덩이를 뒤로 빼며 허리를 꼿꼿하게 편 채 정강이까지 내렸다 일어나세요." },
          { id: "tue_4", title: "덤벨 풀오버 (광배근)", effect: "등 상부 · 광배근 스트레칭 및 수축", gear: "덤벨 10~20kg · 매트", gymNo: "#06 랫풀다운", muscleGroup: "back", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Pullover.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1293s", repMs: 2200, cue: "팔을 쭉 편 채 머리 뒤로 넘겨 겨드랑이 아래 광배근이 늘어나는 느낌을 받으며 당겨오세요." },
          { id: "tue_5", title: "폼롤러 광배근 마사지", effect: "등 운동 후 광배근·어깨 이완", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/1/2/6/6/9/12669.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=243s", repMs: 1900, cue: "옆으로 누워 겨드랑이 뒤쪽에 폼롤러를 대고 위아래로 부드럽게 굴려 뭉친 등을 풀어주세요." },
          { id: "tue_6", title: "폼롤러 흉추(등) 펴기", effect: "굽은 등 · 흉추 가동성 회복", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/4/2/6/2/2/42622.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=94s", repMs: 2200, cue: "날개뼈 아래에 폼롤러를 대고 머리 뒤를 받친 채 천천히 뒤로 젖히며 등을 펴주세요." },
          { id: "tue_7", title: "코브라 등 스트레칭", effect: "허리·척추기립근 가벼운 수축과 이완", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/abdominal-stretch.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=94s", repMs: 2000, cue: "매트에 엎드려 손을 어깨 아래 두고 상체를 부드럽게 일으키며 척추를 늘려주세요." },
          { id: "tue_8", title: "버드독 (등·척추 안정화)", effect: "척추기립근 · 허리 균형 입문", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/07/Bird-Dog.gif", ytUrl: "https://www.youtube.com/watch?v=JRR5OjWLikU", repMs: 2000, cue: "네발기기 자세에서 반대쪽 팔과 다리를 수평으로 쭉 뻗어 2초간 버티세요." },
          { id: "tue_9", title: "가벼운 벤트오버 로우 (10kg)", effect: "등 수축 감각 익히기", gear: "덤벨 10kg", gymNo: "#05 시티드 로우", muscleGroup: "back", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Bent-Over-Dumbbell-Row.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=18s", repMs: 1900, cue: "가벼운 덤벨로 등 근육이 모이는 느낌에 집중하며 당겨주세요." },
          { id: "tue_10", title: "덤벨 등 4분할 콤보 가이드", effect: "데드·로우·원암로우 등 전체 자극", gear: "덤벨 10~20kg", gymNo: "#05 시티드 로우", muscleGroup: "back", difficulty: "보통", reps: 15, unit: "회", type: "gif", frames: ["./assets/images/화요일 등운동.jpg"], ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=18s", repMs: 2100, cue: "상체를 숙여 허리를 곧게 편 상태에서 등 중앙과 광배근이 수축하도록 당겨주세요." },
          { id: "tue_11", title: "엎드려 덤벨 슈퍼맨 Y-레이즈", effect: "등 하부·척추기립근·후면 삼각근 강화", gear: "덤벨 10kg · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "어려움", reps: 12, unit: "회", type: "gif", frames: ["./assets/images/등2.jpg"], ytUrl: "https://www.youtube.com/watch?v=JRR5OjWLikU", repMs: 2200, cue: "매트에 엎드려 팔을 앞으로 뻗은 상태에서 가벼운 덤벨을 살짝 들어 올려 등 전체를 조여주세요." }
        ]
      },
      {
        id: "wed_leg",
        dayIndex: 3,
        label: "수 · 하체",
        desc: "하체 풀(덤벨+맨몸 8종 중 랜덤 5개)",
        items: [
          { id: "wed_1", title: "덤벨 스쿼트", effect: "허벅지 앞(대퇴사두) · 엉덩이 전체", gear: "덤벨 20~30kg", gymNo: "#08 스쿼트 랙", muscleGroup: "legs", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2023/09/Dumbbell-Squat.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=9s", repMs: 2300, cue: "덤벨을 들고 무릎이 발끝 방향을 향하게 앉았다가 뒤꿈치로 바닥을 밀며 일어나세요." },
          { id: "wed_2", title: "덤벨 루마니안 데드리프트", effect: "햄스트링 · 둔근 · 척추기립근", gear: "덤벨 20~30kg", gymNo: "#08 스쿼트 랙", muscleGroup: "legs", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Romanian-Deadlift.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=88s", repMs: 2400, cue: "무릎을 살짝만 굽히고 엉덩이를 뒤로 빼며 정강이 앞까지 덤벨을 내렸다가 엉덩이 힘으로 올라오세요." },
          { id: "wed_3", title: "맨몸 리버스 런지", effect: "하체 좌우 균형 · 무릎 부담 적은 런지", gear: "맨몸", gymNo: "#09 레그 프레스", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/08/bodyweight-reverse-lunge.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=166s", repMs: 1900, cue: "한 발을 뒤로 크게 빼며 무릎이 90도가 될 때까지 앉았다가 앞발 뒤꿈치로 힘껏 돌아오세요." },
          { id: "wed_4", title: "덤벨 스탠딩 카프 레이즈", effect: "종아리 근력 · 하체 혈액순환", gear: "덤벨 20kg", gymNo: "#10 카프 레이즈", muscleGroup: "legs", difficulty: "보통", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Calf-Raise.gif", ytUrl: "https://www.youtube.com/watch?v=Xpts5Tvu9_U", repMs: 1500, cue: "덤벨을 들고 서서 발뒤꿈치를 최대한 높이 들어 올린 뒤 1초 멈추고 천천히 내리세요." },
          { id: "wed_5", title: "덤벨 글루트 브릿지", effect: "둔근 집중 자극 · 허리 부담 완화", gear: "덤벨 20~30kg · 매트", gymNo: "#09 레그 프레스", muscleGroup: "legs", difficulty: "보통", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/01/Dumbbell-Glute-Bridge.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=352s", repMs: 1900, cue: "매트에 누워 골반 위에 덤벨을 올리고, 엉덩이를 꽉 조이며 무릎-골반-어깨가 일직선이 되게 올리세요." },
          { id: "wed_6", title: "맨몸 불가리안 스플릿 스쿼트", effect: "외발 하체 근력 · 힙업 고강도", gear: "맨몸", gymNo: "#08 스쿼트 랙", muscleGroup: "legs", difficulty: "어려움", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/02/Bodyweight-Bulgarian-Split-Squat.gif", ytUrl: "https://www.youtube.com/watch?v=syk5i9Mh4IU", repMs: 2100, cue: "한 발을 뒤쪽 의자나 벤치에 올리고 앞발로 중심을 잡으며 깊게 앉았다 일어나세요." },
          { id: "wed_7", title: "맨몸 글루트 브릿지", effect: "가벼운 힙 활성화 · 골반 안정", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Glute-Bridge-.gif", ytUrl: "https://www.youtube.com/watch?v=iDU5yLurs0w&t=352s", repMs: 1700, cue: "매트에 누워 무릎을 세우고 발뒤꿈치로 바닥을 누르며 엉덩이를 들어 올려 1초간 조여주세요." },
          { id: "wed_8", title: "맨몸 스탠딩 카프 레이즈", effect: "가벼운 종아리 펌핑 · 부종 완화", gear: "맨몸", gymNo: "#10 카프 레이즈", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Standing-Calf-Raise.gif", ytUrl: "https://www.youtube.com/watch?v=Xpts5Tvu9_U", repMs: 1400, cue: "벽이나 의자를 살짝 짚고 발끝으로 서며 종아리를 수축했다 천천히 내려오세요." }
        ]
      },
      {
        id: "thu_shoulder",
        dayIndex: 4,
        label: "목 · 어깨",
        desc: "어깨 풀(덤벨+맨몸+폼롤러 9종 중 랜덤 5개)",
        items: [
          { id: "thu_1", title: "덤벨 숄더 프레스", effect: "어깨 전체(전면·측면 삼각근) 볼륨", gear: "덤벨 10~20kg", gymNo: "#11 숄더 프레스 머신", muscleGroup: "shoulder", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Shoulder-Press.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1368s", repMs: 2100, cue: "허리가 꺾이지 않게 복부에 힘을 주고, 귀 옆에서 머리 위로 덤벨을 수직으로 밀어 올리세요." },
          { id: "thu_2", title: "덤벨 레터럴 레이즈", effect: "측면 삼각근 · 넓은 어깨 프레임", gear: "덤벨 10kg", gymNo: "#12 사이드 레터럴", muscleGroup: "shoulder", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Lateral-Raise.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1593s", repMs: 1900, cue: "승모근이 으쓱하지 않게 어깨를 내린 상태에서 팔꿈치를 양옆으로 어깨 높이까지 들어 올리세요." },
          { id: "thu_3", title: "파이크 푸쉬업", effect: "전면 삼각근 · 맨몸 어깨 고강도", gear: "맨몸 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "shoulder", difficulty: "어려움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Bench-Pike-Push-up.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1368s", repMs: 2100, cue: "엉덩이를 높게 든 ㅅ자 자세에서 정수리가 손 사이 바닥을 향하도록 내려갔다 밀어 올리세요." },
          { id: "thu_4", title: "리어 델트 플라이 (후면 어깨)", effect: "후면 삼각근 · 굽은 어깨 교정", gear: "덤벨 10kg", gymNo: "#02 펙덱(후면)", muscleGroup: "shoulder", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Rear-Delt-Machine-Flys.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1593s", repMs: 1900, cue: "상체를 숙여 팔을 양옆 뒤쪽으로 크게 벌리며 어깨 뒤쪽 근육을 조여주세요." },
          { id: "thu_5", title: "폼롤러 흉추(어깨) 펴기", effect: "어깨 운동 후 흉추·라운드 숄더 이완", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "shoulder", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/4/2/6/2/2/42622.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=94s", repMs: 2300, cue: "날개뼈 아래에 폼롤러를 대고 머리 뒤를 받친 채, 숨을 내쉬며 가슴을 활짝 열어주세요." },
          { id: "thu_6", title: "벽 푸쉬업 (어깨·가슴 워밍업)", effect: "관절 부담 없는 어깨 안정화", gear: "맨몸", gymNo: "#04 프리웨이트 존", muscleGroup: "shoulder", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Narrow-Grip-Wall-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA", repMs: 1700, cue: "벽을 짚고 서서 어깨와 팔꿈치에 무리가 가지 않게 부드럽게 밀어내세요." },
          { id: "thu_7", title: "맨손 사이드 레터럴 레이즈 (웜업)", effect: "측면 삼각근 혈류 유입 · 자극 익히기", gear: "맨몸", gymNo: "#12 사이드 레터럴", muscleGroup: "shoulder", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", frames: ["./assets/images/어깨1.jpg"], ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1593s", repMs: 1600, cue: "맨손으로 삼각근에만 집중해 팔을 양옆으로 들어 올려 어깨에 열감을 먼저 채워주세요." },
          { id: "thu_8", title: "맨손 숄더 프레스 (웜업)", effect: "어깨 관절 워밍업 · 가동성 확보", gear: "맨몸", gymNo: "#11 숄더 프레스 머신", muscleGroup: "shoulder", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", frames: ["./assets/images/어깨2.jpg", "./assets/images/어깨3.jpg"], ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1368s", repMs: 1700, cue: "맨손으로 어깨 근육만 사용한다는 느낌으로 머리 위까지 수직으로 밀어 올렸다 내리세요." },
          { id: "thu_9", title: "맨손 프론트 레터럴 레이즈 (웜업)", effect: "전면 삼각근 집중도 향상", gear: "맨몸", gymNo: "#12 사이드 레터럴", muscleGroup: "shoulder", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", frames: ["./assets/images/어깨4.jpg"], ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1368s", repMs: 1600, cue: "팔을 앞으로 나란히 높이까지 들어 올리며 전면 삼각근의 수축을 먼저 느껴보세요." }
        ]
      },
      {
        id: "fri_arm",
        dayIndex: 5,
        label: "금 · 팔",
        desc: "팔 풀(덤벨+맨몸 7종 중 랜덤 5개)",
        items: [
          { id: "fri_1", title: "덤벨 해머 컬", effect: "이두근 · 상완요골근(팔 두께)", gear: "덤벨 10kg", gymNo: "#13 암컬 머신", muscleGroup: "arms", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/04/Seated-Hammer-Curl.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1893s", repMs: 1900, cue: "팔꿈치를 옆구리에 고정한 상태로 손바닥이 서로 마주 보게 세로로 말아 올렸다 내리세요." },
          { id: "fri_2", title: "덤벨 스캇 해머 컬", effect: "이두근 고립 자극 · 반동 방지", gear: "덤벨 10kg", gymNo: "#13 암컬 머신", muscleGroup: "arms", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/08/Dumbbell-Scott-Hammer-Curl.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1893s", repMs: 2000, cue: "상완을 고정한 채 이두근 힘으로만 천천히 감아 올리고 끝까지 수축을 느껴보세요." },
          { id: "fri_3", title: "덤벨 트라이셉스 킥백", effect: "삼두근 외측두 · 팔 뒤쪽 라인", gear: "덤벨 10kg", gymNo: "#14 케이블 푸쉬다운", muscleGroup: "arms", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Kickback.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1968s", repMs: 1900, cue: "상체를 숙이고 팔꿈치를 몸통에 붙인 채, 전완만 뒤로 쭉 펴며 삼두근을 강하게 조이세요." },
          { id: "fri_4", title: "오버헤드 트라이셉스 익스텐션", effect: "삼두근 장두 · 팔 전체 볼륨", gear: "덤벨 10kg", gymNo: "#14 케이블 푸쉬다운", muscleGroup: "arms", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Seated-EZ-Bar-Overhead-Triceps-Extension.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA&t=1968s", repMs: 2100, cue: "양손으로 덤벨 하나를 머리 위로 들고 팔꿈치가 벌어지지 않게 머리 뒤로 내렸다 쭉 펴세요." },
          { id: "fri_5", title: "덤벨 리스트 컬 (전완근)", effect: "전완근 · 악력 강화 마무리", gear: "덤벨 10kg", gymNo: "#04 프리웨이트 존", muscleGroup: "arms", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Dumbbell-Wrist-Curl.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA", repMs: 1500, cue: "무릎이나 허벅지 위에 전완을 고정하고 손목만 위아래로 움직여 전완근을 자극하세요." },
          { id: "fri_6", title: "클로즈 그립 덤벨 푸쉬업 (삼두)", effect: "맨몸 삼두근 고강도 펌핑", gear: "덤벨 · 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "arms", difficulty: "어려움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/08/Close-grip-Dumbbell-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=avhjL5UD2Jk", repMs: 1900, cue: "팔꿈치를 옆구리에 바짝 붙인 채 내려갔다 삼두근 힘으로 강하게 밀어 올리세요." },
          { id: "fri_7", title: "내로우 그립 벽 푸쉬업", effect: "부담 없는 맨몸 삼두근 자극", gear: "맨몸", gymNo: "#04 프리웨이트 존", muscleGroup: "arms", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Narrow-Grip-Wall-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=qXlRTpW_AZA", repMs: 1600, cue: "벽에 손을 좁게 짚고 팔꿈치를 아래로 굽혔다 펴며 팔 뒤쪽을 자극하세요." }
        ]
      },
      {
        id: "stretch",
        dayIndex: null,
        label: "🧘 스트레칭(주말)",
        desc: "기존 6단계 교정 영상 루틴 (총 130회)",
        items: [
          { id: "st_1", title: "1단계 · 늘어진 뱃살 줄이기", effect: "고관절 신전 및 하복부 자극", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "쉬움", reps: 20, unit: "회", type: "video", repsPerCycle: 1, src: "./assets/clips/stage_1.mp4" },
          { id: "st_2", title: "2단계 · 햄스트링 스트레칭", effect: "오래 앉아 짧아진 허벅지 뒤쪽 이완", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "video", repsPerCycle: 1, src: "./assets/clips/stage_2.mp4" },
          { id: "st_3", title: "3단계 · 코어·척추 강화", effect: "복부 코어와 척추 기립근·둔근 강화", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 30, unit: "회", type: "video", repsPerCycle: 1, src: "./assets/clips/stage_3.mp4" },
          { id: "st_4", title: "4단계 · 기울어진 골반 교정", effect: "90-90 고관절 회전으로 골반 균형 회복 (좌/우 교대)", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "쉬움", reps: 20, unit: "회", type: "video", repsPerCycle: 2, src: "./assets/clips/stage_4.mp4" },
          { id: "st_5", title: "5단계 · 굳은 등 혈액순환", effect: "흉추 회전으로 굳은 등과 어깨 주변 이완", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 20, unit: "회", type: "video", repsPerCycle: 1, src: "./assets/clips/stage_5.mp4" },
          { id: "st_6", title: "6단계 · 굽은 어깨 펴기", effect: "라운드 숄더 교정 및 흉근 스트레칭 (좌/우 교대)", gear: "매트", gymNo: "#07 스트레칭 존", muscleGroup: "shoulder", difficulty: "보통", reps: 20, unit: "회", type: "video", repsPerCycle: 2, src: "./assets/clips/stage_6.mp4" }
        ]
      },
      {
        id: "core",
        dayIndex: null,
        label: "🔥 코어·복근",
        desc: "코어 풀(덤벨+맨몸 8종 중 랜덤 5개)",
        items: [
          { id: "co_1", title: "러시안 트위스트", effect: "옆구리(복사근) · 코어 회전력", gear: "덤벨 10kg · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Russian-Twist.gif", ytUrl: "https://www.youtube.com/watch?v=J1S9LyCnsX0", repMs: 1400, cue: "매트에 앉아 상체를 45도 뒤로 젖히고 덤벨을 든 채 좌우로 몸통을 비틀어 주세요." },
          { id: "co_2", title: "데드버그", effect: "심부 코어 안정화 · 허리 보호", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Dead-Bug.gif", ytUrl: "https://www.youtube.com/watch?v=ayK1dI7sW_o", repMs: 1800, cue: "허리가 바닥에서 뜨지 않게 누른 상태로 반대쪽 팔과 다리를 번갈아 길게 뻗었다 돌아오세요." },
          { id: "co_3", title: "플랭크 홀드", effect: "전신 코어 지구력 (30초 버티기)", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 30, unit: "초", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/plank.gif", ytUrl: "https://www.youtube.com/watch?v=DuEIVr86Pn8", repMs: 1000, cue: "팔꿈치를 어깨 아래 두고 머리부터 발끝까지 일직선을 유지하며 복부와 엉덩이에 힘을 주세요." },
          { id: "co_4", title: "덤벨 사이드 벤드", effect: "옆구리 라인 · 척추 측굴 강화", gear: "덤벨 10~20kg", gymNo: "#04 프리웨이트 존", muscleGroup: "core", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Dumbbell-Side-Bend.gif", ytUrl: "https://www.youtube.com/watch?v=ni2TW2FPvnQ", repMs: 1700, cue: "한 손에 덤벨을 들고 서서 옆구리를 천천히 굽혔다가 반대쪽 복사근 힘으로 수직으로 세우세요." },
          { id: "co_5", title: "라잉 레그 레이즈", effect: "아랫배(하복부) 집중 강화", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Lying-Leg-Raise.gif", ytUrl: "https://www.youtube.com/watch?v=SKCEpgEucFM&t=263s", repMs: 2200, cue: "손을 엉덩이 옆 바닥에 고정하고 허리가 뜨지 않는 범위까지 다리를 내렸다가 복부 힘으로 올리세요." },
          { id: "co_6", title: "마운틴 클라이머", effect: "유산소성 복부 자극 · 전신 체지방 연소", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "어려움", reps: 24, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Mountain-climber.gif", ytUrl: "https://www.youtube.com/watch?v=DBA1eN2NtJI", repMs: 1100, cue: "하이 플랭크 자세에서 무릎을 가슴 쪽으로 빠르게 번갈아 끌어당기세요." },
          { id: "co_7", title: "하이 플랭크", effect: "코어 + 어깨 안정성 기초", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "쉬움", reps: 30, unit: "초", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2023/07/High-Plank.gif", ytUrl: "https://www.youtube.com/watch?v=DuEIVr86Pn8", repMs: 1000, cue: "팔을 편 푸쉬업 시작 자세로 엉덩이가 처지지 않게 복부에 힘을 주고 버티세요." },
          { id: "co_8", title: "바디 소우 플랭크", effect: "심부 복근 고강도 자극", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2025/07/body-saw-plank.gif", ytUrl: "https://www.youtube.com/watch?v=DuEIVr86Pn8", repMs: 1900, cue: "팔꿈치 플랭크 상태에서 발끝을 이용해 몸을 톱질하듯 앞뒤로 천천히 밀었다 당기세요." }
        ]
      },
      {
        id: "roller",
        dayIndex: null,
        label: "🪵 폼롤러·이완",
        desc: "폼롤러 + 매트 이완 6종 중 랜덤 5개",
        items: [
          { id: "ro_1", title: "폼롤러 흉추(등) 펴기", effect: "굽은 등 · 거북목 완화 및 흉추 가동성", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/4/2/6/2/2/42622.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=94s", repMs: 2400, cue: "날개뼈 아래에 폼롤러를 대고 머리 뒤를 받친 채, 숨을 내쉬며 등을 천천히 뒤로 젖히세요." },
          { id: "ro_2", title: "폼롤러 광배근 마사지", effect: "굳은 어깨 · 겨드랑이 뒤쪽 이완", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/1/2/6/6/9/12669.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8&t=243s", repMs: 2000, cue: "옆으로 누워 겨드랑이 아래에 폼롤러를 두고 위아래로 부드럽게 굴리며 뭉친 곳을 풀어주세요." },
          { id: "ro_3", title: "폼롤러 종아리 풀기", effect: "종아리 뭉침 · 하체 부종 완화", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://loveyourbod.fitness/wp-content/uploads/2019/05/Calves-GIF.gif", ytUrl: "https://www.youtube.com/watch?v=MFNIRcpNegA&t=9s", repMs: 1700, cue: "앉아서 종아리 아래에 폼롤러를 두고 발목을 좌우로 흔들거나 위아래로 굴려 근육을 이완하세요." },
          { id: "ro_4", title: "아기 자세 (등·허리 이완)", effect: "척추·어깨 긴장 해소 마무리", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/05/Balasana-Child-Pose.gif", ytUrl: "https://www.youtube.com/watch?v=y7iRRoRm7i8", repMs: 2000, cue: "무릎을 꿇고 엉덩이를 뒤꿈치에 붙인 채 두 팔을 앞으로 길게 뻗으며 깊게 호흡하세요." },
          { id: "ro_5", title: "누워서 햄스트링 스트레칭", effect: "하체 운동 후 허벅지 뒤쪽 마무리 이완", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Hamstrings-Lying-Stretch.gif", ytUrl: "https://www.youtube.com/watch?v=kOYd2oFOojc", repMs: 1800, cue: "매트에 누워 한쪽 다리를 들어 올리고 허벅지 뒤나 종아리를 잡아 가슴 쪽으로 부드럽게 당기세요." },
          { id: "ro_6", title: "스탠딩 햄스트링 스트레칭", effect: "서서 허벅지 뒤·허리 가볍게 풀기", gear: "맨몸", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Standing-Hamstring-Stretch.gif", ytUrl: "https://www.youtube.com/watch?v=kOYd2oFOojc", repMs: 1800, cue: "한 발을 앞으로 내밀고 허리를 편 상태로 상체를 천천히 숙여 뒷다리를 늘려주세요." }
        ]
      },
      {
        id: "age40_light",
        dayIndex: null,
        label: "🌿 40대 이상 운동",
        desc: "홍정기·정선근 교수·정형외과·물리치료사·트레이너 추천 가벼운 홈트 (17종 중 랜덤 5개)",
        items: [
          { id: "age40_1", title: "맨몸 하프 스쿼트 (홍정기 교수 추천)", effect: "홍정기 교수 추천 · 허벅지 근력·혈당 관리·노년 보행력 핵심", gear: "맨몸 (필요시 의자 뒤 보조)", gymNo: "#08 스쿼트 랙", muscleGroup: "legs", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2023/09/Dumbbell-Squat.gif", ytUrl: "https://www.youtube.com/watch?v=mmC7vZGsdY4", repMs: 2300, cue: "홍정기 교수 핵심 처방: 무릎 통증이 없는 깊이(45~60도)까지만 천천히 앉았다 뒤꿈치로 바닥을 밀며 일어나 허벅지 근육을 깨우세요." },
          { id: "age40_2", title: "만세 까치발 카프 레이즈 (트레이너 추천)", effect: "트레이너 추천 · 제2의 심장 종아리 순환·바른 자세 교정", gear: "맨몸 (벽·의자 살짝 지지)", gymNo: "#10 카프 레이즈", muscleGroup: "legs", difficulty: "쉬움", reps: 20, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Standing-Calf-Raise.gif", ytUrl: "https://www.youtube.com/watch?v=Sd5YK7Qm1co", repMs: 1500, cue: "벽이나 의자를 살짝 짚고 숨을 내쉬며 발뒤꿈치를 끝까지 들어 올렸다 1초 정지 후 천천히 내려오세요." },
          { id: "age40_3", title: "벽 짚고 푸쉬업·월 플랭크 (신경외과·트레이너)", effect: "신경외과·트레이너 추천 · 손목·어깨 부담 없는 상체·코어 강화", gear: "맨몸 · 벽", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Narrow-Grip-Wall-Push-Up.gif", ytUrl: "https://www.youtube.com/watch?v=kBgkZKK3_r0", repMs: 1800, cue: "벽에 양손을 어깨너비로 짚고 몸을 일직선으로 유지한 채 가슴이 벽에 닿기 직전까지 굽혔다 밀어내세요." },
          { id: "age40_4", title: "백년허리 신전 스트레칭 · 코브라 (정선근 교수)", effect: "서울대 재활의학과 정선근 교수 추천 · 요추 전만 유지·허리 디스크 예방", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/abdominal-stretch.gif", ytUrl: "https://www.youtube.com/watch?v=69N0NEKDQYU", repMs: 2200, cue: "매트에 엎드려 허리에 힘을 빼고 팔꿈치나 손으로 상체를 부드럽게 일으켜 허리의 자연스러운 C자 커브를 살려주세요." },
          { id: "age40_5", title: "허리 안전한 데드버그 (물리치료사·트레이너)", effect: "물리치료사·트레이너 추천 · 허리 꺾임 없는 심부 코어 안정화", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Dead-Bug.gif", ytUrl: "https://www.youtube.com/watch?v=nYdA9KWocGc", repMs: 2000, cue: "누워서 허리가 바닥에서 뜨지 않게 배꼽을 당긴 뒤, 반대쪽 팔과 다리를 천천히 길게 뻗었다 돌아오세요." },
          { id: "age40_6", title: "척추·골반 안정화 버드독 (정형외과·물리치료사)", effect: "정형외과·물리치료사 추천 · 허리 기립근·둔근·균형 감각 강화", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "보통", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/07/Bird-Dog.gif", ytUrl: "https://www.youtube.com/watch?v=B2uX311UTvE", repMs: 2100, cue: "네발기기 자세에서 허리가 흔들리지 않게 코어를 잡고 반대쪽 팔과 다리를 수평으로 뻗어 2초 버티세요." },
          { id: "age40_7", title: "맨몸 글루트 브릿지 (재활·물리치료사)", effect: "물리치료사 추천 · 엉덩이 근육 활성화로 무릎·허리 통증 완화", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "쉬움", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Glute-Bridge-.gif", ytUrl: "https://www.youtube.com/watch?v=iCFpvvMjnm4", repMs: 1900, cue: "무릎을 세우고 누워 발뒤꿈치로 바닥을 밀며 엉덩이를 들어 올린 뒤, 허리가 과하게 꺾이지 않게 1초간 조여주세요." },
          { id: "age40_8", title: "무릎 보호 리버스 런지 (홍정기 교수·하체 균형)", effect: "홍정기 교수·트레이너 추천 · 무릎 앞쪽 압박 줄인 하체·낙상 예방", gear: "맨몸 (필요시 벽 지지)", gymNo: "#09 레그 프레스", muscleGroup: "legs", difficulty: "어려움", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/08/bodyweight-reverse-lunge.gif", ytUrl: "https://www.youtube.com/watch?v=mmC7vZGsdY4", repMs: 2000, cue: "한 발을 뒤로 크게 빼며 앞쪽 무릎이 발끝을 넘지 않게 앉았다가, 앞발 뒤꿈치 힘으로 안정적으로 돌아오세요." },
          { id: "age40_9", title: "서서 하는 햄스트링·관절 스트레칭 (물리치료사)", effect: "물리치료사 람PT 추천 · 뻣뻣한 허벅지 뒤·허리·관절 가동성 회복", gear: "맨몸", gymNo: "#07 스트레칭 존", muscleGroup: "legs", difficulty: "보통", reps: 15, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Standing-Hamstring-Stretch.gif", ytUrl: "https://www.youtube.com/watch?v=uw1aUHnMfo8", repMs: 1900, cue: "한 발을 앞으로 내밀고 허리를 곧게 편 채 상체를 천천히 숙여 허벅지 뒤쪽이 시원하게 늘어나는 지점에서 호흡하세요." },
          { id: "age40_10", title: "폼롤러 흉추(굽은 등) 펴기 (재활·물리치료사)", effect: "재활의학·물리치료사 추천 · 40대 이후 라운드 숄더·거북목 교정", gear: "폼롤러 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "어려움", reps: 15, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/4/2/6/2/2/42622.gif", ytUrl: "https://www.youtube.com/watch?v=JffrfIMWLE0", repMs: 2300, cue: "날개뼈 아래에 폼롤러를 대고 머리 뒤를 손으로 받친 채, 숨을 내쉬며 가슴을 활짝 열고 등을 부드럽게 펴세요." },
          { id: "age40_11", title: "서서 척추위생 신전 동작 (정선근 교수)", effect: "정선근 교수 백년허리 · 하루 1만 번 척추위생·요추 전만 회복", gear: "맨몸", gymNo: "#07 스트레칭 존", muscleGroup: "back", difficulty: "쉬움", reps: 10, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/06/abdominal-stretch.gif", ytUrl: "https://www.youtube.com/watch?v=s8FvqAuuiZw", repMs: 2200, cue: "양손을 허리 뒤에 대고 시선을 살짝 위로 들며 상체를 부드럽게 뒤로 젖혀 2초 유지하세요. (통증·저림 시 즉시 중단)" },
          { id: "age40_12", title: "백년목 · 거북목 신전 스트레칭 (정선근 교수)", effect: "정선근 교수 백년목 · 일자목·거북목·경추 디스크 예방", gear: "맨몸", gymNo: "#07 스트레칭 존", muscleGroup: "shoulder", difficulty: "쉬움", reps: 10, unit: "회", type: "gif", gifUrl: "https://gymvisual.com/img/p/4/2/6/2/2/42622.gif", ytUrl: "https://www.youtube.com/watch?v=WjSnos8l3fM", repMs: 2200, cue: "허리를 곧게 펴고 양쪽 날개뼈를 뒤로 모은 상태에서 턱을 들며 고개를 천천히 뒤로 젖혀주세요. (팔 저림 시 중단)" },
          { id: "age40_13", title: "허리 안전한 컬업 · 3마라 3하라 (정선근 교수)", effect: "정선근 교수 11단계 몸통 · 윗몸일으키기 대신 디스크 보호 복근", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 10, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Dead-Bug.gif", ytUrl: "https://www.youtube.com/watch?v=EaC9yC3NkRk", repMs: 2100, cue: "한쪽 무릎만 세우고 양손을 허리 아래에 넣어 요추 전만을 유지한 채, 목과 어깨만 바닥에서 3cm 살짝 들어 올리세요." },
          { id: "age40_14", title: "짧은 3초 코어 플랭크 (정선근 교수 11단계)", effect: "정선근 교수 11단계 몸통 · 허리 무리 없는 코어 버티기", gear: "맨몸 · 매트", gymNo: "#07 스트레칭 존", muscleGroup: "core", difficulty: "보통", reps: 15, unit: "초", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/plank.gif", ytUrl: "https://www.youtube.com/watch?v=EaC9yC3NkRk", repMs: 1000, cue: "무릎이나 발끝을 대고 3초씩 짧게 끊어 버티며 허리가 꺾이지 않도록 복부에 단단히 힘을 주세요." },
          { id: "age40_15", title: "푸쉬업 플러스 · 견갑골 안정 (정선근 교수 11단계)", effect: "정선근 교수 11단계 상체 · 굽은 어깨·전거근 강화", gear: "맨몸 · 벽 또는 매트", gymNo: "#04 프리웨이트 존", muscleGroup: "chest", difficulty: "보통", reps: 10, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2023/07/High-Plank.gif", ytUrl: "https://www.youtube.com/watch?v=cSwm7ziLQu4", repMs: 1900, cue: "팔을 쭉 편 하이 플랭크(또는 벽 짚기) 자세에서 팔꿈치는 펴고 날개뼈만 앞으로 밀어 등을 넓혔다 모아주세요." },
          { id: "age40_16", title: "견갑골 돌리기 · 플라이 (정선근 교수 11단계)", effect: "정선근 교수 11단계 상체 · 목·어깨 결림 완화", gear: "맨몸", gymNo: "#02 펙덱(후면)", muscleGroup: "shoulder", difficulty: "쉬움", reps: 12, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Rear-Delt-Machine-Flys.gif", ytUrl: "https://www.youtube.com/watch?v=HflpivrzbAM", repMs: 1800, cue: "허리를 펴고 서서 어깨를 크게 뒤로 돌린 뒤, 양팔을 옆으로 벌려 날개뼈 사이를 부드럽게 조여주세요." },
          { id: "age40_17", title: "외발 스쿼트 균형 운동 (정선근 교수 11단계)", effect: "정선근 교수 11단계 하체 · 보행 안정성·낙상 예방", gear: "맨몸 (벽·의자 보조 가능)", gymNo: "#08 스쿼트 랙", muscleGroup: "legs", difficulty: "어려움", reps: 16, unit: "회", type: "gif", gifUrl: "https://fitnessprogramer.com/wp-content/uploads/2022/02/Bodyweight-Bulgarian-Split-Squat.gif", ytUrl: "https://www.youtube.com/watch?v=nBNvwNI5LRs", repMs: 2100, cue: "한 발을 뒤로 살짝 받치고 허리를 세운 채 앞다리 힘으로 무릎 통증 없는 범위까지만 천천히 앉았다 일어나세요." }
        ]
      }
    ];

export const HOME_EQUIP_OPTIONS = [
      "미니덤벨 10kg", "미니덤벨 20kg", "미니덤벨 30kg",
      "폼롤러", "요가 매트", "저항 밴드", "푸쉬업바", "문틀 철봉"
    ];

export const DEFAULT_GYM_MACHINES: GymMachine[] = [
      { no: "#01", name: "체스트 프레스 머신" },
      { no: "#02", name: "펙덱 플라이 머신" },
      { no: "#03", name: "인클라인 벤치" },
      { no: "#04", name: "프리웨이트 존 (덤벨)" },
      { no: "#05", name: "시티드 로우 머신" },
      { no: "#06", name: "랫풀다운 머신" },
      { no: "#07", name: "매트·스트레칭 존" },
      { no: "#08", name: "스쿼트 랙 / 스미스" },
      { no: "#09", name: "레그 프레스 머신" },
      { no: "#10", name: "카프 레이즈 머신" },
      { no: "#11", name: "숄더 프레스 머신" },
      { no: "#12", name: "사이드 레터럴 머신" },
      { no: "#13", name: "암컬(이두) 머신" },
      { no: "#14", name: "케이블 푸쉬다운" }
    ];
export const DAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
