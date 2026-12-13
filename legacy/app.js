const CATEGORIES = [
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

    const HOME_EQUIP_OPTIONS = [
      "미니덤벨 10kg", "미니덤벨 20kg", "미니덤벨 30kg",
      "폼롤러", "요가 매트", "저항 밴드", "푸쉬업바", "문틀 철봉"
    ];

    const DEFAULT_GYM_MACHINES = [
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

    const DAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    const todayDay = new Date().getDay();
    const DB_KEY = "homet_platform_db_v2";

    function loadDB() {
      const defaults = {
        users: {},
        currentUser: null,
        envMode: "home", // "home" | "gym"
        body: { gender: "M", height: 175, weight: 72, muscle: 32, level: 1 },
        homeEquip: ["미니덤벨 10kg", "미니덤벨 20kg", "미니덤벨 30kg", "폼롤러", "요가 매트"],
        gymName: "우리동네 헬스장",
        gymMachines: DEFAULT_GYM_MACHINES,
        logs: [] // { date: "YYYY-MM-DD", title, reps, kcal, muscleGainG }
      };
      try {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) return defaults;
        return { ...defaults, ...JSON.parse(raw) };
      } catch (_) {
        return defaults;
      }
    }

    function saveDB() {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
      } catch (_) {}
    }

    const db = loadDB();

    async function sha256(text) {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(text);
        const hash = await crypto.subtle.digest("SHA-256", buf);
        return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      return btoa(unescape(encodeURIComponent(text)));
    }

    function showToast(msg) {
      const el = document.getElementById("toastMsg");
      el.textContent = msg;
      el.classList.add("show");
      setTimeout(() => el.classList.remove("show"), 2200);
    }

    function getRecommendedWeightText(st) {
      const b = db.body;
      const baseFactor = (b.muscle / 32) * (b.gender === "M" ? 1 : 0.65) * Number(b.level || 1);
      if (st.gear.includes("맨몸") || st.gear.includes("폼롤러") || st.gear === "매트") return st.gear;
      let recKg = 10;
      if (st.muscleGroup === "legs" || st.muscleGroup === "back") {
        recKg = Math.min(30, Math.max(10, Math.round((20 * baseFactor) / 5) * 5));
      } else if (st.muscleGroup === "chest") {
        recKg = Math.min(30, Math.max(10, Math.round((15 * baseFactor) / 5) * 5));
      } else {
        recKg = Math.min(20, Math.max(10, Math.round((10 * baseFactor) / 5) * 5));
      }
      // snap to user's 10/20/30kg adjustable dumbbell
      const snapped = recKg >= 25 ? 30 : recKg >= 15 ? 20 : 10;
      return `추천 ${snapped}kg`;
    }

    function getDefaultCategoryIdForToday() {
      const match = CATEGORIES.find((c) => c.dayIndex === todayDay);
      return match ? match.id : "stretch";
    }

    function shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function pickRandom5ForCategory(cat) {
      if (cat.id === "stretch") return [...cat.items];
      return shuffleArray(cat.items).slice(0, 5);
    }

    function pickRandom5ByDifficulty(diff) {
      const cat = getActiveCategory();
      const catMatches = cat.items.filter((it) => it.difficulty === diff);
      if (catMatches.length >= 5) return shuffleArray(catMatches).slice(0, 5);
      const usedIds = new Set(catMatches.map((x) => x.id));
      const sameCatRest = cat.items.filter((it) => !usedIds.has(it.id));
      return [...shuffleArray(catMatches), ...shuffleArray(sameCatRest)].slice(0, Math.min(5, cat.items.length));
    }

    const state = {
      todayCatId: getDefaultCategoryIdForToday(),
      activeCatId: getDefaultCategoryIdForToday(),
      visibleItems: [],
      playlist: [],
      mode: "idle", // "idle" | "prep" | "full" | "single" | "rest" | "done"
      isFullRoutine: false,
      isAllMode: false,
      activeDiffFilter: null,
      currentStageIndex: 0,
      currentRep: 1,
      midCounted: false,
      paused: false,
      soundEnabled: true,
      speed: 1,
      restDuration: 30,
      restRemaining: 30,
      restTimerId: null,
      guideRafId: null,
      guideStartTs: 0,
      guideElapsedPaused: 0,
      completedIds: new Set()
    };

    // DOM refs
    const todayBadgeEl = document.getElementById("todayBadge");
    const weightRecommendLineEl = document.getElementById("weightRecommendLine");
    const categoryTabsEl = document.getElementById("categoryTabs");
    const videoEl = document.getElementById("exerciseVideo");
    const gifStageEl = document.getElementById("gifStage");
    const exerciseGifImgEl = document.getElementById("exerciseGifImg");
    const ytExtLinkEl = document.getElementById("ytExtLink");
    const gifCueBarEl = document.getElementById("gifCueBar");
    const gearBadgeEl = document.getElementById("gearBadge");
    const bannerTitle = document.getElementById("bannerTitle");
    const modePill = document.getElementById("modePill");
    const hudStageName = document.getElementById("hudStageName");
    const hudRepCount = document.getElementById("hudRepCount");
    const hudProgressFill = document.getElementById("hudProgressFill");
    const idleOverlay = document.getElementById("idleOverlay");
    const idleTitle = document.getElementById("idleTitle");
    const idleDesc = document.getElementById("idleDesc");
    const restOverlay = document.getElementById("restOverlay");
    const restHeaderLabel = document.getElementById("restHeaderLabel");
    const previewThumbBox = document.getElementById("previewThumbBox");
    const previewThumbImg = document.getElementById("previewThumbImg");
    const restSecondsText = document.getElementById("restSecondsText");
    const nextStagePreview = document.getElementById("nextStagePreview");
    const btnSkipRest = document.getElementById("btnSkipRest");
    const doneOverlay = document.getElementById("doneOverlay");
    const doneTitle = document.getElementById("doneTitle");
    const doneSubtitle = document.getElementById("doneSubtitle");
    const btnNextSingle = document.getElementById("btnNextSingle");
    const btnPlayPause = document.getElementById("btnPlayPause");
    const btnRestartStage = document.getElementById("btnRestartStage");
    const btnSkipStage = document.getElementById("btnSkipStage");
    const btnSoundToggle = document.getElementById("btnSoundToggle");
    const speedSelect = document.getElementById("speedSelect");
    const restDurationSelect = document.getElementById("restDurationSelect");
    const stageListEl = document.getElementById("stageList");
    const routineListTitleEl = document.getElementById("routineListTitle");
    const overallProgressEl = document.getElementById("overallProgress");

    // Audio cues
    let audioCtx = null;
    function ensureAudio() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    }
    function playTone(freq, duration = 0.08, type = "sine", vol = 0.12) {
      if (!state.soundEnabled) return;
      ensureAudio();
      if (!audioCtx) return;
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (_) {}
    }
    function playChime(freqs) {
      freqs.forEach((f, i) => setTimeout(() => playTone(f, 0.16, "triangle", 0.14), i * 110));
    }

    function clearTimers() {
      if (state.restTimerId) { clearInterval(state.restTimerId); state.restTimerId = null; }
      if (state.guideRafId) { cancelAnimationFrame(state.guideRafId); state.guideRafId = null; }
    }

    function getActiveCategory() {
      return CATEGORIES.find((c) => c.id === state.activeCatId) || CATEGORIES[0];
    }

    function getEquipLabelForMode(st) {
      if (db.envMode === "gym") {
        return st.gymNo || "#04 프리웨이트 존";
      }
      return getRecommendedWeightText(st);
    }

    function renderCategoryTabs() {
      categoryTabsEl.innerHTML = "";
      CATEGORIES.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isToday = cat.id === state.todayCatId;
        btn.className = "tab-btn" + (cat.id === state.activeCatId ? " active" : "") + (isToday ? " today-tab" : "");
        const doneCount = cat.items.filter((it) => state.completedIds.has(it.id)).length;
        const todayDot = isToday ? "★ " : "";
        btn.innerHTML = `<span>${todayDot}${cat.label}</span><span class="tab-count">${doneCount}/${cat.items.length}</span>`;
        btn.addEventListener("click", () => selectCategory(cat.id));
        categoryTabsEl.appendChild(btn);
      });
    }

    function selectCategory(catId) {
      clearTimers();
      videoEl.pause();
      state.activeCatId = catId;
      state.isAllMode = false;
      state.activeDiffFilter = null;
      state.mode = "idle";
      state.paused = false;
      const cat = getActiveCategory();
      state.visibleItems = pickRandom5ForCategory(cat);
      state.playlist = state.visibleItems;
      state.currentStageIndex = 0;
      state.currentRep = 0;

      const isToday = cat.id === state.todayCatId;
      idleTitle.textContent = (isToday ? "📅 오늘 추천 · " : "") + `${cat.label} (${state.visibleItems.length}동작)`;
      idleDesc.textContent = `1번 동작 미리보기 + ${state.restDuration}초 기구 세팅 후 자동 시작됩니다.`;

      renderCategoryTabs();
      renderStageList();
      updateOverlays();
      updateControls();
      updateHud();
    }

    function renderStageList() {
      const cat = getActiveCategory();
      const itemsToShow = state.visibleItems;
      if (state.activeDiffFilter) {
        routineListTitleEl.textContent = `🎲 ${state.activeDiffFilter} 난이도 랜덤 5개`;
      } else if (state.isAllMode) {
        routineListTitleEl.textContent = "🏆 주 5일 전체 랜덤 10개";
      } else {
        routineListTitleEl.textContent = cat.id === "stretch"
          ? `${cat.label} · 6단계 동작`
          : `${cat.label} · 오늘의 랜덤 5개 (풀 ${cat.items.length}종)`;
      }

      stageListEl.innerHTML = "";
      itemsToShow.forEach((st, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const currentItem = state.playlist[state.currentStageIndex];
        const isActive = (state.mode === "full" || state.mode === "single" || state.mode === "rest" || state.mode === "prep") && currentItem && currentItem.id === st.id;
        const isDone = state.completedIds.has(st.id);
        btn.className = "stage-item" + (isActive ? " active" : "") + (isDone ? " done" : "");

        const equipBadge = db.envMode === "gym"
          ? `<span class="gym-num-tag">${st.gymNo}</span>`
          : `<span class="stage-gear-tag">${getRecommendedWeightText(st)}</span>`;

        btn.innerHTML = `
          <div class="stage-left">
            <div class="stage-badge">${isDone ? "✓" : idx + 1}</div>
            <div class="stage-info">
              <div class="stage-name">
                <span>${st.title}</span>
                <span class="diff-tag ${st.difficulty}">${st.difficulty}</span>
              </div>
              <div class="stage-desc">${st.effect}</div>
            </div>
          </div>
          <div class="stage-meta">
            <span class="stage-reps">${st.reps}${st.unit || "회"}</span>
            ${equipBadge}
          </div>
        `;
        btn.addEventListener("click", () => {
          ensureAudio();
          state.playlist = state.visibleItems;
          startStage(idx, false);
        });
        stageListEl.appendChild(btn);
      });

      const doneInList = itemsToShow.filter((it) => state.completedIds.has(it.id)).length;
      overallProgressEl.textContent = `${doneInList} / ${itemsToShow.length} 완료`;
    }

    function updateHud() {
      const st = state.playlist[state.currentStageIndex] || state.visibleItems[0];
      if (!st) return;
      hudStageName.textContent = st.title;
      const unit = st.unit || "회";
      hudRepCount.textContent = `${state.currentRep} / ${st.reps}${unit}`;
      const pct = Math.min(100, Math.max(0, (state.currentRep / st.reps) * 100));
      hudProgressFill.style.width = `${pct}%`;
    }

    function updateOverlays() {
      idleOverlay.classList.toggle("hidden", state.mode !== "idle");
      restOverlay.classList.toggle("hidden", state.mode !== "rest" && state.mode !== "prep");
      doneOverlay.classList.toggle("hidden", state.mode !== "done");
    }

    function updateControls() {
      const active = state.mode === "full" || state.mode === "single" || state.mode === "rest" || state.mode === "prep";
      btnPlayPause.disabled = !active;
      btnRestartStage.disabled = !(state.mode === "full" || state.mode === "single");
      btnSkipStage.disabled = !active;
      btnPlayPause.textContent = state.paused ? "▶ 계속" : "⏸ 일시정지";

      if (state.mode === "idle") {
        bannerTitle.textContent = "준비됨 · 단계를 선택하세요";
        modePill.textContent = db.envMode === "gym" ? `🏢 ${db.gymName}` : "🏠 홈트 모드";
        modePill.className = "mode-pill";
      } else if (state.mode === "prep") {
        bannerTitle.textContent = "1번 동작 미리보기 · 기구 세팅";
        modePill.textContent = `${state.restDuration}초 세팅`;
        modePill.className = "mode-pill rest";
      } else if (state.mode === "rest") {
        bannerTitle.textContent = "다음 동작 미리보기 · 휴식/이동";
        modePill.textContent = `${state.restDuration}초 대기`;
        modePill.className = "mode-pill rest";
      } else if (state.mode === "done") {
        bannerTitle.textContent = "운동 완료!";
        modePill.textContent = "완료";
        modePill.className = "mode-pill";
      } else {
        const st = state.playlist[state.currentStageIndex];
        bannerTitle.textContent = st.title;
        modePill.textContent = state.activeDiffFilter
          ? `${state.activeDiffFilter} 랜덤 (${state.currentStageIndex + 1}/${state.playlist.length})`
          : state.isAllMode
          ? `주5일 랜덤 (${state.currentStageIndex + 1}/${state.playlist.length})`
          : state.isFullRoutine ? "전체 진행 중" : "개별 연습 중";
        modePill.className = "mode-pill";
      }
    }

    function showPreviewThumb(st) {
      const imgUrl = (st.frames && st.frames.length > 0) ? st.frames[0] : st.gifUrl;
      if (imgUrl) {
        previewThumbImg.src = imgUrl;
        previewThumbBox.classList.remove("hidden");
      } else {
        previewThumbBox.classList.add("hidden");
      }
    }

    function runRepTimerLoop(st) {
      const stepMs = (st.repMs || 2000) / state.speed;
      state.guideStartTs = performance.now();
      state.guideElapsedPaused = 0;

      function tick(now) {
        if (state.mode !== "full" && state.mode !== "single") return;
        if (state.paused) {
          state.guideStartTs = now - state.guideElapsedPaused;
          state.guideRafId = requestAnimationFrame(tick);
          return;
        }
        const elapsed = now - state.guideStartTs;
        state.guideElapsedPaused = elapsed;

        const completedReps = Math.floor(elapsed / stepMs);
        if (st.frames && st.frames.length > 1) {
          const phase = (elapsed % stepMs) / stepMs;
          const frameIdx = phase < 0.5 ? 0 : 1;
          if (exerciseGifImgEl.dataset.frameIdx !== String(frameIdx)) {
            exerciseGifImgEl.dataset.frameIdx = String(frameIdx);
            exerciseGifImgEl.src = st.frames[frameIdx];
          }
        }
        const displayRep = Math.min(st.reps, completedReps + 1);
        if (displayRep !== state.currentRep) {
          state.currentRep = displayRep;
          updateHud();
          playTone(440, 0.04, "sine", 0.05);
        }

        if (completedReps >= st.reps) {
          finishCurrentStage();
          return;
        }
        state.guideRafId = requestAnimationFrame(tick);
      }

      state.guideRafId = requestAnimationFrame(tick);
    }

    function startStage(index, isFullRoutine) {
      clearTimers();
      state.currentStageIndex = index;
      state.isFullRoutine = isFullRoutine;
      state.mode = isFullRoutine ? "full" : "single";
      state.currentRep = 1;
      state.midCounted = false;
      state.paused = false;

      const st = state.playlist[index];
      updateOverlays();
      updateHud();
      updateControls();
      renderStageList();
      renderCategoryTabs();

      playTone(587.33, 0.12, "triangle", 0.13);

      if (st.type === "video") {
        gifStageEl.classList.add("hidden");
        videoEl.classList.remove("hidden");
        videoEl.src = st.src;
        videoEl.playbackRate = state.speed;
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
        videoEl.classList.add("hidden");
        gifStageEl.classList.remove("hidden");
        gearBadgeEl.textContent = db.envMode === "gym"
          ? `🏢 ${st.gymNo} · ${st.difficulty}`
          : `🏠 ${getRecommendedWeightText(st)} · ${st.difficulty}`;
        gifCueBarEl.textContent = st.cue || st.effect;
        ytExtLinkEl.href = st.ytUrl || "https://www.youtube.com";
        exerciseGifImgEl.dataset.frameIdx = "0";
        exerciseGifImgEl.src = (st.frames && st.frames.length > 0) ? st.frames[0] : st.gifUrl;
        exerciseGifImgEl.alt = st.title;
        runRepTimerLoop(st);
      }
    }

    function startPrepThenRoutine() {
      clearTimers();
      videoEl.pause();
      state.currentStageIndex = 0;
      state.isFullRoutine = true;
      state.mode = "prep";
      state.paused = false;
      state.restRemaining = state.restDuration;
      const firstSt = state.playlist[0];
      restHeaderLabel.textContent = `🧘 스트레칭 후 시작! · 1번 기구 세팅 (${state.restDuration}초)`;
      btnSkipRest.textContent = "세팅 완료 · 바로 시작 ⏭";
      showPreviewThumb(firstSt);
      nextStagePreview.textContent = `1번: ${firstSt.title} (${firstSt.reps}${firstSt.unit || "회"}) · ${getEquipLabelForMode(firstSt)}`;
      restSecondsText.textContent = state.restRemaining;

      updateOverlays();
      updateControls();
      renderStageList();
      playChime([440, 554.37]);

      state.restTimerId = setInterval(() => {
        if (state.paused) return;
        state.restRemaining -= 1;
        restSecondsText.textContent = Math.max(0, state.restRemaining);
        if (state.restRemaining > 0 && state.restRemaining <= 3) playTone(784, 0.08, "sine", 0.1);
        if (state.restRemaining <= 0) {
          clearTimers();
          startStage(0, true);
        }
      }, 1000);
    }

    function startRestBeforeNext(nextIndex) {
      clearTimers();
      videoEl.pause();
      state.mode = "rest";
      state.paused = false;
      state.restRemaining = state.restDuration;
      const nextSt = state.playlist[nextIndex];
      restHeaderLabel.textContent = db.envMode === "gym" ? "🏢 다음 기구 이동 & 미리보기" : "잠시 숨 고르기 · 다음 동작 미리보기";
      btnSkipRest.textContent = "휴식 건너뛰기 ⏭";
      showPreviewThumb(nextSt);
      nextStagePreview.textContent = `다음: ${nextSt.title} (${nextSt.reps}${nextSt.unit || "회"}) · ${getEquipLabelForMode(nextSt)}`;
      restSecondsText.textContent = state.restRemaining;

      updateOverlays();
      updateControls();
      renderStageList();
      playChime([523.25, 659.25]);

      state.restTimerId = setInterval(() => {
        if (state.paused) return;
        state.restRemaining -= 1;
        restSecondsText.textContent = Math.max(0, state.restRemaining);
        if (state.restRemaining > 0 && state.restRemaining <= 3) playTone(784, 0.08, "sine", 0.1);
        if (state.restRemaining <= 0) {
          clearTimers();
          startStage(nextIndex, true);
        }
      }, 1000);
    }

    function recordWorkoutCompletion(st) {
      const todayStr = new Date().toISOString().slice(0, 10);
      const mins = ((st.repMs || 2000) * st.reps) / 60000;
      const met = st.difficulty === "어려움" ? 6.0 : st.difficulty === "보통" ? 4.5 : 3.2;
      const kcal = Math.max(4, Math.round(met * (db.body.weight || 70) * (mins / 60) * 1.8));
      const muscleGainG = Number((kcal * 0.035).toFixed(1));
      db.logs.push({ date: todayStr, title: st.title, reps: st.reps, kcal, muscleGainG });
      saveDB();
      const autoChk = document.getElementById("chkAutoSaveObsidian");
      if (obsidianDirHandle && autoChk && autoChk.checked) { writeTodayToObsidian(true); }
    }

    function finishCurrentStage() {
      clearTimers();
      const st = state.playlist[state.currentStageIndex];
      state.completedIds.add(st.id);
      renderStageList();
      renderCategoryTabs();

      const hasNext = state.currentStageIndex < state.playlist.length - 1;
      if (state.isFullRoutine && hasNext) {
        startRestBeforeNext(state.currentStageIndex + 1);
      } else {
        videoEl.pause();
        state.mode = "done";
        updateOverlays();
        updateControls();
        playChime([523.25, 659.25, 783.99, 1046.5]);

        if (state.isFullRoutine) {
          state.playlist.forEach((item) => recordWorkoutCompletion(item));
          doneTitle.textContent = state.activeDiffFilter ? `🎉 ${state.activeDiffFilter} 5종 완주!` : "오늘의 루틴 완료!";
          doneSubtitle.textContent = `${state.playlist.length}개 동작 완료! [📊 통계] 탭에서 소모 칼로리와 근성장량을 확인해 보세요.`;
          btnNextSingle.classList.add("hidden");
        } else {
          doneTitle.textContent = "동작 완료!";
          doneSubtitle.textContent = `${st.title} (${st.reps}${st.unit || "회"}) 완료 · 통계에 기록되었습니다.`;
          btnNextSingle.classList.toggle("hidden", !hasNext);
        }
      }
    }

    function startDifficultyRandom5(diff) {
      ensureAudio();
      state.activeDiffFilter = diff;
      state.isAllMode = false;
      state.visibleItems = pickRandom5ByDifficulty(diff);
      state.playlist = state.visibleItems;
      startPrepThenRoutine();
    }

    // Video listeners
    videoEl.addEventListener("timeupdate", () => {
      if (state.mode !== "full" && state.mode !== "single") return;
      const st = state.playlist[state.currentStageIndex];
      if (!st || st.type !== "video") return;
      if (st.repsPerCycle === 2 && !state.midCounted && videoEl.duration > 0) {
        if (videoEl.currentTime >= videoEl.duration * 0.5) {
          state.midCounted = true;
          if (state.currentRep < st.reps) {
            state.currentRep += 1;
            updateHud();
            playTone(440, 0.04, "sine", 0.05);
          }
        }
      }
    });

    videoEl.addEventListener("ended", () => {
      if (state.mode !== "full" && state.mode !== "single") return;
      const st = state.playlist[state.currentStageIndex];
      if (!st || st.type !== "video") return;
      if (state.currentRep >= st.reps) {
        finishCurrentStage();
      } else {
        state.currentRep += 1;
        state.midCounted = false;
        updateHud();
        playTone(440, 0.04, "sine", 0.05);
        videoEl.currentTime = 0;
        videoEl.playbackRate = state.speed;
        videoEl.play().catch(() => {});
      }
    });

    // Workout buttons
    document.getElementById("btnFullRoutine").addEventListener("click", () => {
      ensureAudio(); state.isAllMode = false; state.playlist = state.visibleItems; startPrepThenRoutine();
    });
    document.getElementById("btnAll20Set").addEventListener("click", () => {
      ensureAudio(); state.activeDiffFilter = null; state.isAllMode = true;
      const allWeek = CATEGORIES.filter((c) => c.dayIndex !== null).flatMap((c) => c.items);
      state.visibleItems = shuffleArray(allWeek).slice(0, 10);
      state.playlist = state.visibleItems;
      startPrepThenRoutine();
    });
    document.getElementById("btnReroll5").addEventListener("click", () => {
      ensureAudio(); state.activeDiffFilter = null; state.isAllMode = false;
      state.visibleItems = pickRandom5ForCategory(getActiveCategory());
      state.playlist = state.visibleItems; state.mode = "idle";
      renderStageList(); updateOverlays(); updateControls(); updateHud();
    });
    document.getElementById("btnEasy5").addEventListener("click", () => startDifficultyRandom5("쉬움"));
    document.getElementById("btnMid5").addEventListener("click", () => startDifficultyRandom5("보통"));
    document.getElementById("btnHard5").addEventListener("click", () => startDifficultyRandom5("어려움"));
    document.getElementById("btnStartOverlay").addEventListener("click", () => {
      ensureAudio(); state.playlist = state.visibleItems; startPrepThenRoutine();
    });
    document.getElementById("btnRestartRoutine").addEventListener("click", () => {
      ensureAudio();
      if (state.isFullRoutine) startPrepThenRoutine();
      else startStage(state.currentStageIndex, false);
    });
    btnNextSingle.addEventListener("click", () => {
      ensureAudio();
      if (state.currentStageIndex < state.playlist.length - 1) startStage(state.currentStageIndex + 1, false);
    });
    btnPlayPause.addEventListener("click", () => {
      ensureAudio(); state.paused = !state.paused;
      const st = state.playlist[state.currentStageIndex];
      if ((state.mode === "full" || state.mode === "single") && st && st.type === "video") {
        if (state.paused) videoEl.pause(); else videoEl.play().catch(() => {});
      }
      updateControls();
    });
    btnRestartStage.addEventListener("click", () => { ensureAudio(); startStage(state.currentStageIndex, state.isFullRoutine); });
    btnSkipStage.addEventListener("click", () => {
      ensureAudio();
      if (state.mode === "prep") { clearTimers(); startStage(0, true); }
      else if (state.mode === "rest") { clearTimers(); startStage(state.currentStageIndex + 1, true); }
      else if (state.currentStageIndex < state.playlist.length - 1) startStage(state.currentStageIndex + 1, state.isFullRoutine);
      else finishCurrentStage();
    });
    btnSkipRest.addEventListener("click", () => {
      ensureAudio(); const wasPrep = state.mode === "prep"; clearTimers();
      startStage(wasPrep ? 0 : state.currentStageIndex + 1, true);
    });
    document.getElementById("btnAddRest").addEventListener("click", () => {
      state.restRemaining += 10; restSecondsText.textContent = state.restRemaining;
    });
    btnSoundToggle.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      btnSoundToggle.textContent = state.soundEnabled ? "🔊 알림음 켜짐" : "🔇 알림음 꺼짐";
      if (state.soundEnabled) playTone(523.25, 0.08, "sine", 0.1);
    });
    speedSelect.addEventListener("change", (e) => {
      state.speed = parseFloat(e.target.value) || 1;
      videoEl.playbackRate = state.speed;
    });
    restDurationSelect.addEventListener("change", (e) => {
      state.restDuration = parseInt(e.target.value, 10) || 30;
    });

    // Env switch (Home vs Gym)
    function updateEnvUI() {
      document.getElementById("btnEnvHome").classList.toggle("active", db.envMode === "home");
      document.getElementById("btnEnvGym").classList.toggle("active", db.envMode === "gym");
      const b = db.body;
      weightRecommendLineEl.textContent = db.envMode === "gym"
        ? `🏢 ${db.gymName} 연동 중 · 기구 번호(#01~#14) 순서로 안내합니다.`
        : `🏠 홈트 모드 (${b.gender === "M" ? "남" : "여"} ${b.height}cm/${b.weight}kg · 근력 ${b.muscle}kg 기준 적정 무게 추천)`;
      renderStageList();
      updateControls();
    }
    document.getElementById("btnEnvHome").addEventListener("click", () => { db.envMode = "home"; saveDB(); updateEnvUI(); });
    document.getElementById("btnEnvGym").addEventListener("click", () => { db.envMode = "gym"; saveDB(); updateEnvUI(); });

    // View Switching
    function switchView(viewId) {
      document.querySelectorAll(".view-section").forEach((el) => el.classList.toggle("active", el.id === viewId));
      document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === viewId));
      if (viewId === "viewStats") renderStats();
      if (viewId === "viewFood") renderNutrition();
      if (viewId === "viewAccount") renderAccountPage();
    renderGymAdmin();
      if (viewId === "viewProfile") renderProfilePage();
      if (viewId === "viewGymAdmin") renderGymAdmin();
    }
    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // Statistics Page
    function renderStats() {
      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);
      const weekAgo = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
      const monthAgo = new Date(now.getTime() - 29 * 86400000).toISOString().slice(0, 10);

      let tCnt = 0, tKcal = 0, tMus = 0;
      let wCnt = 0, wKcal = 0, wMus = 0;
      let mCnt = 0, mKcal = 0, mMus = 0;
      const todayItems = [];
      const dayMap = {};

      db.logs.forEach((l) => {
        if (l.date === todayStr) { tCnt++; tKcal += l.kcal; tMus += l.muscleGainG; todayItems.push(l); }
        if (l.date >= weekAgo) { wCnt++; wKcal += l.kcal; wMus += l.muscleGainG; dayMap[l.date] = (dayMap[l.date] || 0) + l.kcal; }
        if (l.date >= monthAgo) { mCnt++; mKcal += l.kcal; mMus += l.muscleGainG; }
      });

      document.getElementById("statTodayVal").textContent = `${tCnt}종 · ${tKcal} kcal`;
      document.getElementById("statTodayMuscle").textContent = `가상 근성장량: +${tMus.toFixed(1)} g`;
      document.getElementById("statWeekVal").textContent = `${wCnt}종 · ${wKcal} kcal`;
      document.getElementById("statWeekMuscle").textContent = `가상 근성장량: +${wMus.toFixed(1)} g`;
      document.getElementById("statMonthVal").textContent = `${mCnt}종 · ${mKcal} kcal`;
      document.getElementById("statMonthMuscle").textContent = `가상 근성장량: +${mMus.toFixed(1)} g`;

      // 7-day bar chart
      const chartEl = document.getElementById("weekBarChart");
      chartEl.innerHTML = "";
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 86400000);
        const key = d.toISOString().slice(0, 10);
        days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, val: dayMap[key] || 0 });
      }
      const maxV = Math.max(100, ...days.map((d) => d.val));
      days.forEach((d) => {
        const col = document.createElement("div");
        col.className = "bar-col";
        const hPct = Math.round((d.val / maxV) * 100);
        col.innerHTML = `<div style="font-size:0.68rem;color:#cbd5e1;">${d.val || ""}</div><div class="bar-fill" style="height:${Math.max(4, hPct)}%"></div><div class="bar-lbl">${d.label}</div>`;
        chartEl.appendChild(col);
      });

      // Standard muscle comparison
      const b = db.body;
      const stdMuscle = b.gender === "M" ? (b.weight * 0.44).toFixed(1) : (b.weight * 0.36).toFixed(1);
      const diff = (b.muscle - Number(stdMuscle)).toFixed(1);
      document.getElementById("stdMuscleBox").innerHTML = `
        • 내 체중(<strong>${b.weight}kg</strong>) 기준 표준 골격근량: <strong>${stdMuscle} kg</strong><br/>
        • 내 현재 골격근량: <strong>${b.muscle} kg</strong> (${diff >= 0 ? `+${diff}kg 우수` : `${diff}kg 보강 필요`})<br/>
        • 누적 운동 추정 근성장 합계: <strong>+${mMus.toFixed(1)} g</strong> (최근 30일)
      `;
      document.getElementById("todayLogList").innerHTML = todayItems.length
        ? todayItems.map((it) => `• ${it.title} (${it.reps}회 · ${it.kcal} kcal)`).join("<br/>")
        : "아직 오늘 완료한 운동 기록이 없습니다.";
    }
    document.getElementById("btnResetStats").addEventListener("click", () => {
      db.logs = []; saveDB(); renderStats(); showToast("통계 기록이 초기화되었습니다.");
    });

    // Nutrition Page
    function renderNutrition() {
      const b = db.body;
      const goal = document.getElementById("dietGoalSelect").value;
      // Mifflin-St Jeor BMR
      const bmr = Math.round(10 * b.weight + 6.25 * b.height - 5 * 30 + (b.gender === "M" ? 5 : -161));
      const tdee = Math.round(bmr * 1.45);
      const targetKcal = goal === "muscle" ? tdee + 300 : goal === "diet" ? tdee - 350 : tdee;
      const proteinG = Math.round(b.weight * (goal === "muscle" ? 1.8 : 1.5));
      const carbsG = Math.round((targetKcal * 0.48) / 4);
      const fatG = Math.round((targetKcal - proteinG * 4 - carbsG * 4) / 9);

      document.getElementById("nutritionSummary").innerHTML = `
        <div class="stat-label">내 신체(${b.height}cm · ${b.weight}kg · 근육 ${b.muscle}kg) 일일 권장 섭취량</div>
        <div class="stat-val">${targetKcal} kcal</div>
        <div class="stat-sub">단백질 <strong>${proteinG}g</strong> · 탄수화물 <strong>${carbsG}g</strong> · 지방 <strong>${Math.max(30, fatG)}g</strong></div>
      `;

      const foods = goal === "diet"
        ? [
            { name: "닭가슴살 150g + 샐러드", info: "단백질 34g · 210 kcal", tag: "저칼로리 고단백" },
            { name: "삶은 계란 3개 + 그릭요거트 100g", info: "단백질 28g · 280 kcal", tag: "간편 아침/간식" },
            { name: "현미밥 150g + 연어구이 120g", info: "단백질 26g · 430 kcal", tag: "오메가3 보충" }
          ]
        : [
            { name: "닭가슴살 200g + 고구마 200g", info: "단백질 46g · 480 kcal", tag: "근성장 대표 식단" },
            { name: "프로틴 쉐이크 1스쿱 + 바나나 1개", info: "단백질 25g · 230 kcal", tag: "운동 직후 추천" },
            { name: "소고기 우둔살 150g + 현미밥 210g", info: "단백질 38g · 540 kcal", tag: "근력·회복" }
          ];

      document.getElementById("foodRecList").innerHTML = foods.map((f) => `
        <div class="stage-item">
          <div>
            <div class="stage-name">${f.name}</div>
            <div class="stage-desc">${f.info}</div>
          </div>
          <span class="stage-reps">${f.tag}</span>
        </div>
      `).join("");
    }
    document.getElementById("dietGoalSelect").addEventListener("change", renderNutrition);

    // Account, Body & Equipment DB Page
    function maskEmail(email) {
      const [id, dom] = (email || "").split("@");
      if (!dom) return "***";
      return id.slice(0, 2) + "***@" + dom;
    }

    function renderAccountPage() {
      const pill = document.getElementById("authStatusPill");
      const loggedBox = document.getElementById("loggedInBox");
      const formsWrap = document.getElementById("authFormsWrap");
      if (db.currentUser && db.users[db.currentUser]) {
        const u = db.users[db.currentUser];
        pill.textContent = `👤 ${u.nickname}님 (보안 로그인)`;
        loggedBox.style.display = "block";
        formsWrap.style.display = "none";
        document.getElementById("userProfileMasked").innerHTML = `
          닉네임: <strong>${u.nickname}</strong> (${u.gender === "M" ? "남성" : "여성"})<br/>
          이메일: ${maskEmail(u.email)} · 암호: SHA-256 해시 보호됨
        `;
      } else {
        pill.textContent = "🔒 로그인 / 회원가입";
        loggedBox.style.display = "none";
        formsWrap.style.display = "block";
      }

      document.getElementById("bodyGender").value = db.body.gender;
      document.getElementById("bodyHeight").value = db.body.height;
      document.getElementById("bodyWeight").value = db.body.weight;
      document.getElementById("bodyMuscle").value = db.body.muscle;
      document.getElementById("bodyLevel").value = String(db.body.level);

      const sampleChest = CATEGORIES[0].items[0];
      const sampleLeg = CATEGORIES[2].items[0];
      document.getElementById("recommendedWeightsPreview").innerHTML = `
        <strong>현재 적정 덤벨 세팅:</strong> 가슴(${getRecommendedWeightText(sampleChest)}) · 하체(${getRecommendedWeightText(sampleLeg)}) · 팔/어깨(추천 10kg)
      `;

      // Home equipment checkboxes
      const eqWrap = document.getElementById("homeEquipCheckboxes");
      eqWrap.innerHTML = "";
      HOME_EQUIP_OPTIONS.forEach((eq) => {
        const lbl = document.createElement("label");
        lbl.className = "check-chip";
        const checked = db.homeEquip.includes(eq) ? "checked" : "";
        lbl.innerHTML = `<input type="checkbox" value="${eq}" ${checked} /><span>${eq}</span>`;
        eqWrap.appendChild(lbl);
      });

      // Gym mapping
      document.getElementById("gymNameInput").value = db.gymName || "";
      const gymWrap = document.getElementById("gymMappingList");
      gymWrap.innerHTML = db.gymMachines.map((m, i) => `
        <div class="stage-item" style="padding:7px 10px;">
          <span style="font-weight:700;color:var(--rest);min-width:38px;">${m.no}</span>
          <input data-gym-idx="${i}" type="text" value="${m.name}" style="flex:1;padding:5px 8px;font-size:0.8rem;" />
        </div>
      `).join("");
    }

    document.getElementById("btnTabLogin").addEventListener("click", () => {
      document.getElementById("loginForm").style.display = "grid";
      document.getElementById("signupForm").style.display = "none";
    });
    document.getElementById("btnTabSignup").addEventListener("click", () => {
      document.getElementById("loginForm").style.display = "none";
      document.getElementById("signupForm").style.display = "grid";
    });

    document.getElementById("signupForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nickname = document.getElementById("suNick").value.trim();
      const pass = document.getElementById("suPass").value;
      const email = document.getElementById("suEmail").value.trim();
      const birth = document.getElementById("suBirth").value;
      const gender = document.getElementById("suGender").value;
      const passHash = await sha256(nickname + ":" + pass);
      db.users[nickname] = { nickname, passHash, email, birth, gender };
      db.currentUser = nickname;
      db.body.gender = gender;
      saveDB();
      renderAccountPage();
      updateEnvUI();
      showToast("보안 회원가입 및 로그인이 완료되었습니다!");
    });

    document.getElementById("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nickname = document.getElementById("loginNick").value.trim();
      const pass = document.getElementById("loginPass").value;
      const u = db.users[nickname];
      if (!u) { showToast("등록되지 않은 닉네임입니다."); return; }
      const passHash = await sha256(nickname + ":" + pass);
      if (passHash !== u.passHash) { showToast("암호가 일치하지 않습니다."); return; }
      db.currentUser = nickname;
      saveDB();
      renderAccountPage();
      showToast(`${nickname}님 환영합니다!`);
    });

    document.getElementById("btnLogout").addEventListener("click", () => {
      db.currentUser = null; saveDB(); renderAccountPage(); showToast("로그아웃되었습니다.");
    });

    document.getElementById("bodyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      db.body = {
        gender: document.getElementById("bodyGender").value,
        height: Number(document.getElementById("bodyHeight").value) || 175,
        weight: Number(document.getElementById("bodyWeight").value) || 72,
        muscle: Number(document.getElementById("bodyMuscle").value) || 32,
        level: Number(document.getElementById("bodyLevel").value) || 1
      };
      saveDB();
      renderAccountPage();
      updateEnvUI();
      showToast("인바디 정보 저장 및 적정 무게가 업데이트되었습니다!");
    });

    document.getElementById("btnSaveHomeEquip").addEventListener("click", () => {
      const checked = Array.from(document.querySelectorAll("#homeEquipCheckboxes input:checked")).map((el) => el.value);
      db.homeEquip = checked;
      saveDB();
      showToast("홈트 보유 기구 DB가 저장되었습니다!");
    });

    document.getElementById("btnSaveGymDB").addEventListener("click", () => {
      db.gymName = document.getElementById("gymNameInput").value.trim() || "우리동네 헬스장";
      document.querySelectorAll("[data-gym-idx]").forEach((inp) => {
        const idx = Number(inp.dataset.gymIdx);
        if (db.gymMachines[idx]) db.gymMachines[idx].name = inp.value.trim() || db.gymMachines[idx].name;
      });
      saveDB();
      updateEnvUI();
      showToast("헬스장 및 기구 번호가 저장되었습니다!");
    });


    // Obsidian Local Folder Read/Write (File System Access API for localhost)
    let obsidianDirHandle = null;

    function buildTodayMarkdown() {
      const todayStr = new Date().toISOString().slice(0, 10);
      const todayLogs = db.logs.filter((l) => l.date === todayStr);
      const totalKcal = todayLogs.reduce((a, b) => a + b.kcal, 0);
      const totalMus = todayLogs.reduce((a, b) => a + b.muscleGainG, 0).toFixed(1);
      const b = db.body;
      const lines = [
        "---",
        `date: ${todayStr}`,
        "tags: [홈트, 운동기록, 우리집헬린이]",
        `env: ${db.envMode === "gym" ? db.gymName : "홈트"}`,
        `weight_kg: ${b.weight}`,
        `muscle_kg: ${b.muscle}`,
        `total_kcal: ${totalKcal}`,
        `est_muscle_gain_g: ${totalMus}`,
        "---",
        "",
        `# 🏋️ ${todayStr} 운동 기록`,
        "",
        `- **환경:** ${db.envMode === "gym" ? `헬스장 (${db.gymName})` : "홈트"}`,
        `- **신체 정보:** ${b.gender === "M" ? "남성" : "여성"} · ${b.height}cm · ${b.weight}kg (골격근 ${b.muscle}kg)`,
        `- **오늘 요약:** 총 **${todayLogs.length}종** 완료 · **${totalKcal} kcal** 소모 · 추정 근성장 **+${totalMus} g**`,
        "",
        "## 완료한 동작",
        ...(todayLogs.length
          ? todayLogs.map((l, i) => `- [x] ${i + 1}. **${l.title}** (${l.reps}회 · ${l.kcal} kcal)`)
          : ["- [ ] 아직 완료한 동작이 없습니다."]),
        ""
      ];
      return lines.join("\n");
    }

    async function readObsidianFolderNotes() {
      const listEl = document.getElementById("obsidianNotesList");
      if (!obsidianDirHandle) {
        listEl.textContent = "먼저 [📂 Obsidian 폴더 연결] 버튼으로 로컬 폴더를 선택해 주세요.";
        return;
      }
      try {
        const files = [];
        for await (const entry of obsidianDirHandle.values()) {
          if (entry.kind === "file" && entry.name.endsWith(".md")) {
            const file = await entry.getFile();
            const text = await file.text();
            files.push({ name: entry.name, size: file.size, preview: text.slice(0, 90).replace(/\n/g, " ") });
          }
        }
        files.sort((a, b) => b.name.localeCompare(a.name));
        if (!files.length) {
          listEl.textContent = "폴더에 .md 파일이 아직 없습니다. 오늘 운동 기록을 저장해 보세요!";
        } else {
          listEl.innerHTML = `<strong>📁 ${obsidianDirHandle.name} (${files.length}개 노트):</strong><br/>` +
            files.slice(0, 8).map((f) => `• <code>${f.name}</code> (${f.size}B)`).join("<br/>");
        }
      } catch (err) {
        listEl.textContent = "폴더 읽기 중 오류가 발생했습니다: " + err.message;
      }
    }

    async function writeTodayToObsidian(silent = false) {
      if (!obsidianDirHandle) {
        if (!silent) showToast("먼저 Obsidian 폴더를 연결해 주세요.");
        return;
      }
      try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const fileName = `${todayStr}_운동기록.md`;
        const fileHandle = await obsidianDirHandle.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(buildTodayMarkdown());
        await writable.close();
        if (!silent) showToast(`${fileName} 저장 완료!`);
        await readObsidianFolderNotes();
      } catch (err) {
        if (!silent) showToast("저장 실패: localhost 환경인지 확인해 주세요.");
      }
    }

    document.getElementById("btnConnectObsidian").addEventListener("click", async () => {
      if (!window.showDirectoryPicker) {
        showToast("이 미리보기/브라우저에서는 폴더 연결이 제한됩니다. localhost(.bat)로 실행해 주세요.");
        return;
      }
      try {
        obsidianDirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
        const pill = document.getElementById("obsidianStatusPill");
        pill.textContent = `연결됨: ${obsidianDirHandle.name}`;
        pill.className = "mode-pill";
        showToast(`Obsidian 폴더(${obsidianDirHandle.name}) 연결 완료!`);
        await readObsidianFolderNotes();
      } catch (err) {
        if (err && err.name !== "AbortError") {
          showToast("폴더 연결 실패: PC에서 localhost(.bat)로 실행 후 시도해 주세요.");
        }
      }
    });

    document.getElementById("btnSaveObsidianNow").addEventListener("click", () => writeTodayToObsidian(false));
    document.getElementById("btnReadObsidianNotes").addEventListener("click", () => readObsidianFolderNotes());

    document.getElementById("btnCopyObsidianMd").addEventListener("click", () => {
      const md = buildTodayMarkdown();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(md).then(() => showToast("Obsidian 마크다운이 복사되었습니다!")).catch(() => {});
      } else {
        const ta = document.createElement("textarea");
        ta.value = md; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); document.body.removeChild(ta);
        showToast("Obsidian 마크다운이 복사되었습니다!");
      }
    });

    document.getElementById("btnDownloadObsidianMd").addEventListener("click", () => {
      const todayStr = new Date().toISOString().slice(0, 10);
      const blob = new Blob([buildTodayMarkdown()], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${todayStr}_운동기록.md`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`${todayStr}_운동기록.md 다운로드 시작!`);
    });



    // KISA / NIST Password Security Policy Validator (8+ chars, alpha + digit + special, no nickname/sequence)
    function checkPasswordRules(pass, nickname = "") {
      const lenOk = pass.length >= 8;
      const alphaOk = /[A-Za-z]/.test(pass);
      const numOk = /[0-9]/.test(pass);
      const specOk = /[!@#$%^&*()_+\-=\[\]{};':"\|,.<>\/?`~]/.test(pass);
      const lower = pass.toLowerCase();
      const nickBad = nickname && nickname.length >= 2 && lower.includes(nickname.toLowerCase());
      const seqBad = /(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|password|1111|aaaa)/i.test(pass);
      const safeOk = pass.length > 0 && !nickBad && !seqBad;
      return { lenOk, alphaOk, numOk, specOk, safeOk, valid: lenOk && alphaOk && numOk && specOk && safeOk };
    }

    function updatePassChecklistUI() {
      const pass = document.getElementById("gateSuPass").value;
      const nick = document.getElementById("gateSuNick").value.trim();
      const r = checkPasswordRules(pass, nick);
      const setRule = (id, ok, text) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = (ok ? "● " : "○ ") + text;
        el.style.color = ok ? "#4ade80" : "#94a3b8";
      };
      setRule("ruleLen", r.lenOk, "8자 이상");
      setRule("ruleAlpha", r.alphaOk, "영문");
      setRule("ruleNum", r.numOk, "숫자");
      setRule("ruleSpec", r.specOk, "특수문자(!@#$)");
      setRule("ruleSafe", r.safeOk, "닉네임·연속문자 제외");
    }

    document.getElementById("gateSuPass").addEventListener("input", updatePassChecklistUI);
    document.getElementById("gateSuNick").addEventListener("input", updatePassChecklistUI);
    document.getElementById("btnToggleGatePass").addEventListener("click", () => {
      const inp = document.getElementById("gateSuPass");
      inp.type = inp.type === "password" ? "text" : "password";
    });

    // Gate Modal & Email Domain Combo
    const authGateModal = document.getElementById("authGateModal");
    const gateDomainSel = document.getElementById("gateSuEmailDomainSelect");
    const gateDomainCustom = document.getElementById("gateSuEmailCustom");
    gateDomainSel.addEventListener("change", () => {
      gateDomainCustom.style.display = gateDomainSel.value === "custom" ? "block" : "none";
    });

    document.getElementById("gateTabLogin").addEventListener("click", () => {
      document.getElementById("gateLoginForm").style.display = "grid";
      document.getElementById("gateSignupForm").style.display = "none";
    });
    document.getElementById("gateTabSignup").addEventListener("click", () => {
      document.getElementById("gateLoginForm").style.display = "none";
      document.getElementById("gateSignupForm").style.display = "flex";
    });
    document.getElementById("btnStartTutorial").addEventListener("click", () => {
      authGateModal.classList.add("hidden");
      showToast("튜토리얼 모드로 시작합니다!");
    });

    document.getElementById("gateSignupForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nickname = document.getElementById("gateSuNick").value.trim();
      const pass = document.getElementById("gateSuPass").value;
      const pCheck = checkPasswordRules(pass, nickname);
      if (!pCheck.valid) {
        showToast("암호 보안 규정을 모두 충족해 주세요 (8자 이상·영문·숫자·특수문자·연속문자 제외).");
        return;
      }
      const emailId = document.getElementById("gateSuEmailId").value.trim();
      const domain = gateDomainSel.value === "custom" ? gateDomainCustom.value.trim() : gateDomainSel.value;
      const email = `${emailId}@${domain || "gmail.com"}`;
      const birth = document.getElementById("gateSuBirth").value;
      const gender = document.getElementById("gateSuGender").value;
      const passHash = await sha256(nickname + ":" + pass);
      db.users[nickname] = { nickname, passHash, email, birth, gender, passUpdatedAt: new Date().toISOString().slice(0, 10) };
      db.currentUser = nickname;
      db.body.gender = gender;
      saveDB();
      authGateModal.classList.add("hidden");
      renderAccountPage();
      renderProfilePage();
      updateEnvUI();
      showToast(`${nickname}님 회원가입 및 로그인 완료!`);
    });

    document.getElementById("gateLoginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nickname = document.getElementById("gateLoginNick").value.trim();
      const pass = document.getElementById("gateLoginPass").value;
      const u = db.users[nickname];
      if (!u) { showToast("등록되지 않은 닉네임입니다."); return; }
      const passHash = await sha256(nickname + ":" + pass);
      if (passHash !== u.passHash) { showToast("암호가 일치하지 않습니다."); return; }
      db.currentUser = nickname;
      saveDB();
      authGateModal.classList.add("hidden");
      renderAccountPage();
      renderProfilePage();
      showToast(`${nickname}님 환영합니다!`);
    });

    if (db.currentUser && db.users[db.currentUser]) {
      authGateModal.classList.add("hidden");
    }

    // Profile Page
    function renderProfilePage() {
      const box = document.getElementById("profileInfoBox");
      if (db.currentUser && db.users[db.currentUser]) {
        const u = db.users[db.currentUser];
        box.innerHTML = `
          닉네임: <strong>${u.nickname}</strong> (${u.gender === "M" ? "남성" : "여성"})<br/>
          이메일: ${maskEmail(u.email)}<br/>
          최근 암호 변경일: <strong>${u.passUpdatedAt || "오늘"}</strong> (1달에 1회 변경 권장)
        `;
      } else {
        box.innerHTML = "현재 <strong>튜토리얼(비회원)</strong> 모드입니다. 로그인하시면 회원정보와 암호 관리를 이용하실 수 있습니다.";
      }
      const qnas = db.qnas || [];
      document.getElementById("qnaListBox").innerHTML = qnas.length
        ? qnas.map((q) => `• [${q.date}] ${q.text}`).join("<br/>")
        : "등록된 문의가 없습니다.";
    }

    document.getElementById("changePassForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!db.currentUser || !db.users[db.currentUser]) { showToast("로그인 후 암호를 변경할 수 있습니다."); return; }
      const newP = document.getElementById("newPassInput").value;
      if (!checkPasswordRules(newP, db.currentUser).valid) {
        showToast("새 암호도 8자 이상·영문·숫자·특수문자 포함 및 연속문자 제외 규칙을 지켜주세요.");
        return;
      }
      db.users[db.currentUser].passHash = await sha256(db.currentUser + ":" + newP);
      db.users[db.currentUser].passUpdatedAt = new Date().toISOString().slice(0, 10);
      saveDB();
      document.getElementById("newPassInput").value = "";
      renderProfilePage();
      showToast("암호가 안전하게 변경되었습니다!");
    });

    document.getElementById("btnProfileLogout").addEventListener("click", () => {
      db.currentUser = null; saveDB(); renderAccountPage(); renderProfilePage(); authGateModal.classList.remove("hidden"); showToast("로그아웃되었습니다.");
    });

    document.getElementById("btnDeleteAccount").addEventListener("click", () => {
      if (!db.currentUser) return;
      delete db.users[db.currentUser];
      db.currentUser = null;
      saveDB();
      renderAccountPage();
      renderProfilePage();
      authGateModal.classList.remove("hidden");
      showToast("회원 탈퇴가 처리되었습니다.");
    });

    document.getElementById("qnaForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = document.getElementById("qnaInput").value.trim();
      if (!txt) return;
      db.qnas = db.qnas || [];
      db.qnas.unshift({ date: new Date().toISOString().slice(0, 10), text: txt });
      saveDB();
      document.getElementById("qnaInput").value = "";
      renderProfilePage();
      showToast("관리자 Q&A가 등록되었습니다!");
    });

    // Save Workout Memo + AI Feedback
    document.getElementById("btnSaveMemoAndLog").addEventListener("click", () => {
      const memo = document.getElementById("workoutMemoInput").value.trim();
      const todayStr = new Date().toISOString().slice(0, 10);
      db.memos = db.memos || [];
      if (memo) db.memos.push({ date: todayStr, text: memo });
      saveDB();
      if (obsidianDirHandle) writeTodayToObsidian(false);
      else showToast("운동 메모 및 오늘 기록이 저장되었습니다!");
    });


    // Open native calendar picker when clicking anywhere on date input (including year)
    document.querySelectorAll('input[type="date"]').forEach((inp) => {
      inp.style.cursor = "pointer";
      inp.addEventListener("click", () => {
        try { if (inp.showPicker) inp.showPicker(); } catch (_) {}
      });
    });


    // Populate Year / Month / Day selects and sync with calendar picker
    (function initBirthSelects() {
      const ySel = document.getElementById("gateSuBirthYear");
      const mSel = document.getElementById("gateSuBirthMonth");
      const dSel = document.getElementById("gateSuBirthDay");
      const dateInp = document.getElementById("gateSuBirth");
      const calBtn = document.getElementById("btnOpenBirthCal");
      if (!ySel || !mSel || !dSel || !dateInp) return;

      const curYear = new Date().getFullYear();
      for (let y = curYear; y >= 1940; y--) {
        const opt = document.createElement("option");
        opt.value = String(y); opt.textContent = `${y}년`;
        if (y === 1995) opt.selected = true;
        ySel.appendChild(opt);
      }
      for (let m = 1; m <= 12; m++) {
        const opt = document.createElement("option");
        opt.value = String(m).padStart(2, "0"); opt.textContent = `${m}월`;
        mSel.appendChild(opt);
      }
      for (let d = 1; d <= 31; d++) {
        const opt = document.createElement("option");
        opt.value = String(d).padStart(2, "0"); opt.textContent = `${d}일`;
        dSel.appendChild(opt);
      }
      function syncToHidden() {
        dateInp.value = `${ySel.value}-${mSel.value}-${dSel.value}`;
      }
      [ySel, mSel, dSel].forEach((el) => el.addEventListener("change", syncToHidden));
      dateInp.addEventListener("change", () => {
        if (!dateInp.value) return;
        const [yy, mm, dd] = dateInp.value.split("-");
        if (yy) ySel.value = yy;
        if (mm) mSel.value = mm;
        if (dd) dSel.value = dd;
      });
      if (calBtn) {
        calBtn.addEventListener("click", () => {
          try { if (dateInp.showPicker) dateInp.showPicker(); else dateInp.click(); } catch (_) {}
        });
      }
      syncToHidden();
    })();


    // 2차 기획: 지점 · 사장님 · 알바 · 일반회원 관리
    function ensureGymAdminDB() {
      if (!db.gymAdmin) {
        db.gymAdmin = {
          role: "member",
          branchName: db.gymName || "우리동네 헬스장",
          notice: "운동 전 스트레칭 5분 필수! 기구 사용 후 원위치 부탁드립니다.",
          staffs: [{ id: "staff01", shift: "09:00~18:00", perm: true }],
          attendance: [],
          calls: [],
          members: [
            { name: db.currentUser || "홍길동(체험)", feePaid: true, expireDate: "2026-12-31" },
            { name: "김헬린", feePaid: true, expireDate: "2027-01-15" }
          ]
        };
      }
    }
    ensureGymAdminDB();

    function addDays(dateStr, days) {
      const d = new Date(dateStr);
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    }

    function renderGymAdmin() {
      ensureGymAdminDB();
      const ga = db.gymAdmin;
      document.getElementById("btnRoleMember").classList.toggle("active", ga.role === "member");
      document.getElementById("btnRoleStaff").classList.toggle("active", ga.role === "staff");
      document.getElementById("btnRoleOwner").classList.toggle("active", ga.role === "owner");

      document.getElementById("panelRoleMember").style.display = ga.role === "member" ? "grid" : "none";
      document.getElementById("panelRoleStaff").style.display = ga.role === "staff" ? "grid" : "none";
      document.getElementById("panelRoleOwner").style.display = ga.role === "owner" ? "block" : "none";

      document.getElementById("gymNoticeBanner").innerHTML = `📢 <strong>[${ga.branchName}] 공지:</strong> ${ga.notice}`;

      const me = ga.members[0];
      document.getElementById("memberMembershipBadge").textContent = `🎫 이용권: ${me.expireDate}까지 (${me.feePaid ? "정상" : "미납"})`;
      document.getElementById("memberStatusCard").innerHTML = `
        지점: <strong>${ga.branchName}</strong><br/>
        회원명: <strong>${db.currentUser || me.name}</strong><br/>
        회비 상태: <strong>${me.feePaid ? "납부 완료" : "미납"}</strong><br/>
        이용 가능일: <strong>${me.expireDate}</strong>까지
      `;

      document.getElementById("memberCallHistory").innerHTML = ga.calls.length
        ? ga.calls.map((c) => `• [${c.time}] ${c.msg} <strong>(${c.done ? "처리완료" : "대기중"})</strong>`).join("<br/>")
        : "보낸 호출 메시지가 없습니다.";

      document.getElementById("staffAttendanceLog").innerHTML = ga.attendance.length
        ? ga.attendance.slice(0, 6).map((a) => `• ${a}`).join("<br/>")
        : "출퇴근 기록이 없습니다.";

      const inboxEl = document.getElementById("staffInboxList");
      inboxEl.innerHTML = ga.calls.length ? "" : "<div style='font-size:0.8rem;color:var(--muted);'>대기 중인 호출 메시지가 없습니다.</div>";
      ga.calls.forEach((c, idx) => {
        const row = document.createElement("div");
        row.className = "stage-item";
        row.innerHTML = `<div><div class="stage-name">${c.msg}</div><div class="stage-desc">${c.sender} · ${c.time}</div></div>`;
        const btn = document.createElement("button");
        btn.className = c.done ? "btn-secondary" : "btn-primary";
        btn.textContent = c.done ? "완료됨" : "처리완료";
        btn.addEventListener("click", () => { ga.calls[idx].done = true; saveDB(); renderGymAdmin(); });
        row.appendChild(btn);
        inboxEl.appendChild(row);
      });

      document.getElementById("ownerStaffList").innerHTML = ga.staffs.length
        ? ga.staffs.map((st) => `• <strong>${st.id}</strong> (${st.shift}) · 권한: ${st.perm ? "공지·회원관리" : "기본"}`).join("<br/>")
        : "등록된 알바가 없습니다.";

      const mListEl = document.getElementById("ownerMemberList");
      mListEl.innerHTML = "";
      ga.members.forEach((m, idx) => {
        const row = document.createElement("div");
        row.className = "stage-item";
        row.innerHTML = `<div><div class="stage-name">${m.name}</div><div class="stage-desc">만료: ${m.expireDate} · ${m.feePaid ? "정상" : "만료"}</div></div>`;
        const extBtn = document.createElement("button");
        extBtn.className = "btn-amber";
        extBtn.style.padding = "6px 10px";
        extBtn.style.fontSize = "0.76rem";
        extBtn.textContent = "+1일 연장";
        extBtn.addEventListener("click", () => {
          ga.members[idx].expireDate = addDays(ga.members[idx].expireDate, 1);
          saveDB(); renderGymAdmin(); showToast(`${m.name} 이용권 +1일 연장 완료!`);
        });
        row.appendChild(extBtn);
        mListEl.appendChild(row);
      });
    }

    document.getElementById("btnRoleMember").addEventListener("click", () => { db.gymAdmin.role = "member"; saveDB(); renderGymAdmin(); });
    document.getElementById("btnRoleStaff").addEventListener("click", () => { db.gymAdmin.role = "staff"; saveDB(); renderGymAdmin(); });
    document.getElementById("btnRoleOwner").addEventListener("click", () => { db.gymAdmin.role = "owner"; saveDB(); renderGymAdmin(); });

    document.getElementById("btnCallStaff").addEventListener("click", () => {
      const box = document.getElementById("staffCallModal");
      box.style.display = box.style.display === "none" ? "block" : "none";
    });
    document.getElementById("btnSendStaffCall").addEventListener("click", () => {
      const inp = document.getElementById("staffCallMsgInput");
      const msg = inp.value.trim();
      if (!msg) return;
      const nowT = new Date().toTimeString().slice(0, 5);
      db.gymAdmin.calls.unshift({ sender: db.currentUser || "일반회원", msg, time: nowT, done: false });
      inp.value = "";
      document.getElementById("staffCallModal").style.display = "none";
      saveDB(); renderGymAdmin();
      showToast("직원에게 호출 메시지가 전송되었습니다!");
    });

    document.getElementById("btnStaffCheckIn").addEventListener("click", () => {
      db.gymAdmin.attendance.unshift(`출근 (${new Date().toLocaleString("ko-KR")})`);
      saveDB(); renderGymAdmin(); showToast("출근 기록 완료!");
    });
    document.getElementById("btnStaffCheckOut").addEventListener("click", () => {
      db.gymAdmin.attendance.unshift(`퇴근 (${new Date().toLocaleString("ko-KR")})`);
      saveDB(); renderGymAdmin(); showToast("퇴근 기록 완료!");
    });

    document.getElementById("ownerBranchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      db.gymAdmin.branchName = document.getElementById("ownerBranchName").value.trim();
      db.gymAdmin.notice = document.getElementById("ownerNoticeInput").value.trim();
      db.gymName = db.gymAdmin.branchName;
      saveDB(); renderGymAdmin(); updateEnvUI(); showToast("지점 및 공지사항이 저장되었습니다!");
    });

    document.getElementById("ownerStaffForm").addEventListener("submit", (e) => {
      e.preventDefault();
      db.gymAdmin.staffs.push({
        id: document.getElementById("ownerStaffId").value.trim(),
        shift: document.getElementById("ownerStaffShift").value.trim(),
        perm: document.getElementById("ownerStaffPerm").checked
      });
      e.target.reset();
      saveDB(); renderGymAdmin(); showToast("알바 등록이 완료되었습니다!");
    });

    document.getElementById("ownerEquipForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const no = document.getElementById("ownerEqNo").value.trim();
      const name = document.getElementById("ownerEqName").value.trim();
      const guide = document.getElementById("ownerEqGuide").value.trim();
      db.gymMachines.push({ no, name: `${name} - ${guide}` });
      e.target.reset();
      saveDB(); renderAccountPage(); showToast(`${no} 기구가 등록되었습니다!`);
    });

    // Init
    const todayCat = CATEGORIES.find((c) => c.id === state.todayCatId) || CATEGORIES[0];
    todayBadgeEl.textContent = `📅 오늘(${DAY_NAMES[todayDay]}) 추천: ${todayCat.label}`;
    selectCategory(state.todayCatId);
    updateEnvUI();
    renderAccountPage();
