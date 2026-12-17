# 도형몬 교실 결투용 Realtime Database 규칙

현재 게임은 교실 PC에서 실행하는 LAN 방식입니다. 이 파일은 Firebase 전환용으로 검증한 규칙과 서버 연동 규약입니다. 규칙만 게시하면 아직 서버가 발급한 권한이 없으므로 모든 학생의 접근이 거부됩니다. Firebase 전환 전에도 기존 LAN 결투는 동작합니다.

## 적용

도형몬 전용 Realtime Database 인스턴스의 규칙 탭에서 database.rules.json 내용을 붙여 넣고 게시합니다. 다른 앱과 공유하는 DB의 규칙을 그대로 덮어쓰면 기존 앱의 접근도 차단됩니다. Firebase Authentication에서 익명 로그인을 활성화합니다. 학생 로그인만으로는 반에 가입되지 않습니다.

## 데이터 구조

서버가 만든 반과 경기 식별자, 각 단계 키는 16~64자의 영문자, 숫자, 밑줄, 하이픈만 허용합니다. 난수 16바이트 이상의 base64url 값을 권장합니다. 4자리 방 번호는 서버에서만 조회하고 DB 경로에 쓰지 않습니다. 시간은 Unix 밀리초입니다.

- classes/{classId}/members/{uid}/until 은 교사가 승인한 학생의 권한 만료 시각입니다.
- classes/{classId}/matches/{matchId} 아래에 다음 필드를 둡니다.
  - p1, p2 는 서로 다른 두 참가자의 인증 UID입니다.
  - expiresAt 은 경기 정보 열람 만료 시각입니다. state 값은 quiz, battle, finished 중 하나입니다.
  - turns/{uid}/key 와 turns/{uid}/deadline 은 학생별 현재 단계 키와 마감 시각입니다.
  - views/{uid} 는 해당 학생에게 공개할 화면 정보입니다. 자신의 단계 키, 문제, 선택지, 공개 체력, 확정된 결과만 포함합니다. 이 하위 경로 전체가 읽히므로 정답, 상대의 미공개 기술, 토큰과 개인정보를 절대 넣지 않습니다.
  - inputs/{uid}/{key} 는 학생이 쓸 수 있는 유일한 경로입니다. 선택지 번호 0, 1, 2, 3 중 하나를 숫자로 한 번만 기록합니다. 본인도 원본을 조회하거나 수정·삭제할 수 없습니다. 제출 확인은 서버가 views/{uid} 에 반영합니다.
  - secret 은 정답과 계산용 상태를 보관하는 서버 전용 경로입니다.

## 서버 구현 시 필요한 보호

신뢰할 수 있는 서버에서 인증 UID와 반 가입 권한을 확인하고 참가자 배정, 단계 발급, 채점 및 승패를 처리합니다. 관리자 SDK는 규칙을 우회할 수 있으므로 요청 본문의 UID와 점수를 신뢰하지 않습니다. 관리자 비밀키를 웹 앱이나 GitHub에 올리지 않습니다.

교사 승인 또는 일회성 초대, 참가 시도 횟수 제한, App Check 적용을 권장합니다. 반 번호나 방 번호만으로 권한을 주지 않습니다. 학생 브라우저는 자기 views/{uid} 만 구독하고 inputs/{uid}/{key} 에 set(number)으로 제출합니다. 서버는 마감과 단계 키를 재확인하고 트랜잭션으로 한 번만 처리합니다. 키는 재사용하지 않고 이전 입력을 삭제하기 전에 반드시 단계를 닫습니다. 경기 종료 후에는 필요 없는 데이터를 정리합니다. 이미 내려받은 정보는 권한 철회로 회수할 수 없습니다.

## 로컬 검증

Firebase Realtime Database 에뮬레이터를 127.0.0.1 포트 56341에서 실행하고 별도 터미널에서 `node test-rules.cjs` 를 실행합니다. 테스트는 demo-figure 에뮬레이터의 규칙과 테스트 반을 덮어씁니다. 전용 테스트 환경에서만 사용하세요. 공식 에뮬레이터 4.11.2에서 58개 검사를 통과했습니다.

[보안 규칙의 상속](https://firebase.google.com/docs/database/security/core-syntax) · [관리자 SDK 접근 권한](https://firebase.google.com/docs/database/admin/start) · [에뮬레이터](https://firebase.google.com/docs/emulator-suite/connect_rtdb)
