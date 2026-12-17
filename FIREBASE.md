# 도형몬 · 무료 온라인 교실

Firebase Spark와 GitHub Pages를 사용합니다. Cloud Functions 배포와 별도 실행 파일이 필요 없습니다. 이전 버전의 개인 초대 코드와 규칙은 사용하지 않습니다.

## 첫 수업 전에 한 번 설정하기

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 도형몬 프로젝트를 선택합니다. Authentication → 로그인 방법에서 익명과 이메일/비밀번호를 활성화합니다. Authentication → 사용자 → 사용자 추가에서 교사 계정을 만들고 UID를 복사합니다. 비밀번호는 본인만 보관합니다.
2. 도형몬 전용 Realtime Database → 규칙에서 [database.rules.json](database.rules.json) 전체를 붙여넣고 게시합니다. 다른 앱이 함께 사용하는 DB라면 기존 규칙을 덮어쓰지 마세요.
3. Realtime Database → 데이터의 루트에 setup 노드를 만들고 그 밑에 다음 두 문자열을 입력합니다. 대소문자에 주의하세요.

| 경로 | 값 |
|---|---|
| setup/teacherUid | 방금 만든 교사의 Authentication UID |
| setup/apiKey | 프로젝트 설정 → 일반 → 내 앱 → 웹 앱 구성의 apiKey 값 |

두 값 모두 따옴표 없이 입력합니다. setup 전체를 읽는 권한은 허용하지 않습니다. 브라우저가 Firebase에 접속할 때 필요한 웹 API 키만 공개됩니다. 서비스 계정 키나 로그인 비밀번호를 DB에 넣지 마세요.

## 수업 진행

[교사 화면](https://jink67-gm.github.io/figure/?teacher)에서 교사 계정으로 로그인하고 방 만들기를 누릅니다. 인터넷만 연결하면 됩니다. 교실은 한 번에 하나이며 여러 경기를 동시에 운영할 수 있습니다. 학생은 메뉴에서 도형몬을 데려오거나 [학생 화면](https://jink67-gm.github.io/figure/?online)에서 대여합니다.

6자리 교실 번호는 참가 신청용입니다. 명단의 참가 번호를 학생 화면과 대조한 뒤 짝을 골라 경기 시작을 누릅니다. 전체 경기에서 중계 대상을 바꿀 수 있습니다. 결과에 모험 보상은 없으며 소유 여부까지 인증하지는 않습니다.

교사 탭이 판정을 맡습니다. 화면을 켜 두고 중계 도중 교사 탭을 닫았으면 같은 계정으로 다시 로그인하세요. 단계별 제한은 2분, 경기는 최대 30분, 교실은 2시간입니다. 교실 닫기는 경기 기록도 지웁니다. 닫지 않고 만료된 방은 다음 방을 만들 때 교체됩니다. Firebase 익명 인증 계정은 경기 기록과 별개입니다.

## 보안 및 테스트

학생은 자신만의 참가 신청과 경기 입력만 작성하며 본인에게 배정된 경기 화면만 읽습니다. 퀴즈 정답과 공개 전 기술은 학생에게 전송하지 않습니다. 교사 UID는 관리자 콘솔에서만 변경합니다. 로그인한 교사는 신뢰하는 판정자입니다. 6자리 번호가 유출되면 외부인의 대기 신청은 가능하므로 학생 번호를 확인하세요. 무료 한도 초과 시 접속이 제한될 수 있습니다.

로컬 전용 Realtime Database 에뮬레이터를 127.0.0.1:56341에서 실행하고 node test-rules.cjs로 보안 규칙을 검사합니다. 테스트는 demo-figure 네임스페이스를 사용합니다. node test-online.cjs로 판정 로직을 검사합니다.

[Firebase 한도](https://firebase.google.com/docs/database/usage/limits) · [웹 API 키 안내](https://firebase.google.com/docs/projects/api-keys)
