# MooMoo Grange Mini

> 10살 쌍둥이 Sharon·Erin·Aaron을 위한 **블록 → AI 에이전트 → 실제로 돌아가는 웹앱** 학습 플랫폼.
> 무무학당(MooMoo Academy) 수업의 "Vibe Coding" 실습 도구.

---

## 1. 한 줄로 말하면

> **아이들이 Blockly 블록으로 "내가 뭘 만들고 싶은지" 조립 → Claude가 작업 DAG로 분해 → 에이전트가 코드 생성 → 실시간 브라우저에서 동작 + 매 단계마다 "배움 팝업"이 뜨는** 풀스택 교육 앱.

"스펙을 조립하면 AI가 구현까지 해주는" 경험을 통해 *컴퓨팅 사고력 4요소*(분해·패턴·추상·알고리즘)를 자연스럽게 익히도록 설계됨.

---

## 2. 왜 만들었나 (Why)

무무그렌지 홈스쿨링 커리큘럼에서 아이들이 다음 세 가지를 동시에 경험하게 하려는 도구:

1. **스펙 사고**: 코드를 짜기 전에 "무엇을 만들 건지(Goal) · 어떤 기능(Feature) · 어떤 규칙(Constraint) · 어떻게 검증(Test)"을 분리해서 생각하는 습관.
2. **AI 협업**: LLM 에이전트가 어떻게 일하는지(계획 → 실행 → 테스트 → 배포) 실시간 관찰.
3. **즉시 만족감**: 5분 안에 "내 아이디어가 진짜 돌아가는 웹사이트로" 바뀌는 도파민 피드백.

전통적인 Scratch/Blockly는 "블록이 곧 코드"지만, 여기서는 **블록이 "스펙(Spec)"이고 AI가 그 스펙을 읽어 실제 HTML/CSS/JS를 써낸다**. 미래형 개발 워크플로(프롬프트 엔지니어링·에이전트 오케스트레이션)를 초등 3학년 수준으로 번역한 셈.

---

## 3. 무엇을 하나 (What)

### 3.1 아이 관점 플로우
```
[설계 탭]             [미션 탭]          [배움 탭]         [결과 탭]
🎯 목표 블록         📡 태스크 진행      📚 CS 개념 카드    🖥️ 실제 동작하는
✨ 기능 블록    →    ⚡ 에이전트 출력  →  💡 한 줄 설명  →  웹앱 미리보기
🔒 규칙 블록         ✅ 완료 체크        📖 "더 알고 싶어?"
🧪 테스트 블록
🚀 발사 블록
```

### 3.2 블록 5종 (NuggetSpec DSL)
| 블록 | 역할 | 채우는 내용 |
|------|------|-------------|
| 🎯 `nugget_goal` | 프로젝트 루트 (항상 1개) | 제목·설명·프레임워크(vanilla/p5/phaser/none) |
| ✨ `feature` | 기능 요구사항 | "누르면 반응하는 큰 버튼" 같은 자연어 |
| 🔒 `constraint` | 규칙/제약 | "꼭 초록색이어야 해" 같은 제약 |
| 🧪 `when_then` | BDD 스타일 테스트 | "만약 X → 그러면 Y" |
| 🚀 `deploy_web` | 배포 대상 | 웹 미리보기 / 콘솔 출력 |

### 3.3 AI 파이프라인 (4단계)
| Phase | 모듈 | 하는 일 |
|-------|------|---------|
| `planning` | `metaPlanner.ts` | NuggetSpec → 최대 6개 태스크 DAG (의존성 포함) |
| `executing` | `agentRunner.ts` | 의존성 순서대로 태스크를 하나씩 Claude Sonnet 4.6에 전달, `{filename: content}` JSON 회수 |
| `testing` | `orchestrator.ts` | When/Then 기준 manual-check 결과 스트리밍 |
| `deploying` | `sessions.ts` GET `/preview` | 생성된 HTML/CSS/JS를 inline 통합 → iframe으로 라이브 미리보기 |

---

## 4. 아키텍처

```
┌─────────────────── frontend (Vite + React 19 + TS) ───────────────────┐
│                                                                        │
│   [BlockCanvas] ── Blockly workspace (MooMoo theme)                   │
│        ↓ onSpecChange                                                  │
│   [App.tsx]  ←─ useBuildSession() ←─ WebSocket /ws?session=XXX        │
│        ↓                                                               │
│   [MissionControl][TeachingPanel][PreviewPanel][SpecPreview]          │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
           │ POST /api/sessions          ▲ WebSocket 이벤트
           │ POST /api/sessions/:id/start│ (phase_change/task_started/
           │ GET  /api/sessions/:id/preview│  agent_output/teaching_moment...)
           ▼                             │
┌─────────────────── backend (Express 5 + ws + TS) ─────────────────────┐
│                                                                        │
│   routes/sessions.ts ─ 세션 생성 · 시작 · 미리보기 · 파일 조회          │
│                                                                        │
│   services/                                                            │
│   ├─ sessionStore.ts   (in-memory Map<id, Session>)                   │
│   ├─ metaPlanner.ts    ─── Claude Sonnet 4.6 (DAG 분해)               │
│   ├─ agentRunner.ts    ─── Claude Sonnet 4.6 (파일 생성)              │
│   ├─ orchestrator.ts   ─── phase state machine + broadcast            │
│   └─ teachingEngine.ts ─── 12개 CS 개념 ↔ 이벤트 매핑                 │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

- **실시간 전송은 전부 WebSocket.** HTTP는 세션 생성/시작/미리보기에만 사용.
- **세션 저장소는 in-memory**라 서버 재시작 시 날아감 (v1은 의도적 단순화).
- **LLM은 Anthropic SDK 직접 호출**. `model: claude-sonnet-4-6`, 메타플래너 4096 토큰 / 에이전트 8192 토큰.

---

## 5. 데이터 플로우: Spec → 실제 웹앱

```
1. 아이가 블록 조립
   └─ workspaceToSpec()                 [blockInterpreter.ts]
       ↓
2. NuggetSpec JSON
   {
     goal: "클릭 카운터",
     description: "알록달록 예쁜 버튼으로 숫자를 세는 앱",
     framework: "vanilla",
     requirements: [{type:"feature", description:"..."}],
     tests: [{when:"버튼을 누르면", then:"숫자가 1 올라가야 해"}],
     deployment: {target:"web"}
   }
       ↓
3. POST /api/sessions + /start
       ↓
4. metaPlanner.decompose(spec)          [Claude 호출 #1]
   └─ Task[] (최대 6개, id/title/description/dependencies)
       ↓ broadcast: plan_ready
       ↓ teachingEngine.getMoments("plan_ready")
       ↓
5. 의존성 topological order로 loop:
   for each ready task:
     executeTask(task, spec, accumulatedFiles)  [Claude 호출 #N]
       ↓ broadcast: task_started → agent_output (chunk) → task_completed
       ↓ teachingEngine이 파일 확장자 감지 → first_html / first_css / first_js 모먼트 발사
       ↓
6. 모든 task 완료 → session.generatedCode에 Record<filename,content> 저장
       ↓ broadcast: test_results (manual_check)
       ↓ broadcast: deploy_complete { previewUrl }
       ↓
7. GET /api/sessions/:id/preview
   └─ index.html + 나머지 파일들을 <style>/<script> 인라인으로 합쳐 단일 HTML 반환
       ↓
8. 아이 브라우저 [PreviewPanel] iframe에 즉시 로딩 — 돌아가는 앱 완성
```

---

## 6. Teaching Engine (교육 커리큘럼 레이어)

`backend/src/services/teachingEngine.ts` 한 파일이 "AI의 행동"과 "CS 개념 설명"을 이어붙이는 핵심.

### 6.1 이벤트 → 개념 매핑
```ts
plan_ready    → ['task_decomposition']                 (분해 사고)
task_started  → ['iteration']                          (반복 개선)
first_html    → ['html_structure', 'dom']              (첫 HTML 파일 등장 시)
first_css     → ['css_styling']
first_js      → ['javascript_logic','variables','functions','events']
test_run      → ['testing']
deploy_start  → ['deployment']
```
같은 개념은 세션 중 1회만 발사(`shown` Set으로 중복 방지) → 아이가 정보 폭탄 맞지 않게 설계.

### 6.2 Moment 포맷 (한국어 10세 눈높이)
```
headline:    🧩 큰 문제를 작은 조각으로 나누기
explanation: 레고 블록으로 성을 만들 때처럼...
tellMeMore:  이걸 "분해(Decomposition)"라고 해요 — 컴퓨팅 사고력 4기둥 중 하나...
```
총 **12개 개념** 커리큘럼 내장: 분해 · HTML · CSS · JS · 변수 · 함수 · 이벤트 · 테스트 · 배포 · 반복 · DOM.

---

## 7. MooMoo Design System

프론트엔드 전체가 무무목장 브랜드 톤으로 통일되어 있어, 아이들이 코딩 앱에서도 **목장 분위기**를 느끼도록 설계됨.

### 7.1 컬러 팔레트 (Tailwind `moo.*`)
| 토큰 | HEX | 용도 |
|------|-----|------|
| `moo-ivory` | `#F5F0E8` | 메인 배경 (절대 pure white 금지) |
| `moo-milk` | `#FAF7F2` | 카드·패널 배경 |
| `moo-ivory-dark` | `#E8E0D2` | 구분선 |
| `moo-gold` | `#C4A46C` | 악센트·버튼 하이라이트 |
| `moo-brown` | `#5C4033` | 본문 텍스트 (딥브라운) |
| `moo-brown-light` | `#7A6655` | 보조 텍스트 |
| `moo-sage` | `#7A8B6F` | 기능 블록 컬러 |
| `moo-ranch` | `#4A5D44` | 목표 블록·주요 CTA |

### 7.2 Blockly 테마 오버라이드
`BlockCanvas.tsx`에서 `Blockly.Theme.defineTheme('moomoo', ...)`로 **작업장·툴박스·flyout·스크롤바·삽입 마커**까지 팔레트 내에서 처리.

### 7.3 타이포그래피
- 영문 제목: **Cormorant Garamond** (serif)
- 한글 제목: **Noto Serif KR**
- 본문: **Noto Sans KR**
- 블록 UI: Noto Sans KR Bold 12px

### 7.4 레이아웃 규칙
- 라운드: 12~20px (`moo`: 16px, `moo-sm`: 12px, `pill`: 100px)
- 여백: 24 / 40 / 64px 3단계 (`moo-sm` / `moo-md` / `moo-lg`)
- 아이콘: 이모지 우선(부담 적고 아이 친화적)

### 7.5 AI가 생성하는 코드도 같은 시스템을 따름
`agentRunner.ts`의 시스템 프롬프트에 디자인 가이드를 명시 — Claude가 뽑는 HTML/CSS도 아이보리 배경·딥브라운 텍스트·12~20px 라운드를 강제받음.

---

## 8. 로컬 실행

### 사전 준비
- Node.js 20+
- `ANTHROPIC_API_KEY` 환경 변수

### 설치
```bash
npm run install:all
```

### 개발 서버 (동시 실행)
```bash
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```
- Backend: `http://localhost:8000`
- Frontend: `http://localhost:5173` (Vite)

Vite dev server가 WebSocket/API를 프록시하지 **않기** 때문에, 프로덕션에선 프론트 빌드 산출물을 백엔드가 서빙하거나 같은 도메인에 리버스프록시하는 구조를 전제로 함.

---

## 9. 파일 구조

```
moomoo-grange-mini/
├── package.json              # concurrently로 be/fe 동시 실행
├── backend/
│   ├── package.json          # express 5, @anthropic-ai/sdk 0.74, ws 8
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts         # Express + WebSocketServer + broadcast()
│       ├── routes/
│       │   └── sessions.ts   # POST/GET /api/sessions/* + /preview
│       └── services/
│           ├── sessionStore.ts   # in-memory Session Map
│           ├── metaPlanner.ts    # Claude로 Task DAG 분해
│           ├── agentRunner.ts    # Claude로 파일 생성
│           ├── orchestrator.ts   # phase FSM + 이벤트 방송
│           └── teachingEngine.ts # 12개 CS 개념 큐레이션
└── frontend/
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js    # moo.* 팔레트
    ├── postcss.config.js
    └── src/
        ├── main.tsx
        ├── App.tsx           # 4탭 컨테이너
        ├── index.css
        ├── components/
        │   ├── BlockCanvas.tsx     # Blockly + moomoo theme
        │   ├── Header.tsx          # phase 상태·GO/Reset·유저 스위치
        │   ├── MissionControl.tsx  # 태스크 진행·에이전트 stdout
        │   ├── TeachingPanel.tsx   # 배움 모먼트 카드
        │   ├── PreviewPanel.tsx    # iframe 라이브 미리보기
        │   └── SpecPreview.tsx     # 우측 사이드바 Spec 요약
        ├── hooks/
        │   └── useBuildSession.ts  # useReducer + WS 이벤트 라우팅
        ├── lib/
        │   ├── blockDefinitions.ts # 5종 블록 정의 + 툴박스 + 스타터
        │   └── blockInterpreter.ts # workspace → NuggetSpec 변환
        └── types/
            └── index.ts            # NuggetSpec·TaskInfo·TeachingMoment·BuildState
```

---

## 10. 설계 포인트 요약

| 포인트 | 의도 |
|--------|------|
| **Spec-first DSL** (블록 = 스펙, 코드 ≠ 블록) | "코드 문법 외우기"가 아니라 "요구사항 표현"을 먼저 가르침 |
| **DAG 기반 태스크 실행** | 아이가 "의존성"이라는 실제 SW 엔지니어링 개념을 시각적으로 만남 |
| **WebSocket 스트리밍** | Claude의 chunk 단위 출력이 그대로 화면에 흐름 → "AI가 일하는 중"을 체감 |
| **Teaching Moments 1-회-발사** | 정보 과부하 방지. 개념은 "처음 등장할 때"만 팝업 |
| **MooMoo Design System** | 목장·홈스쿨·도구 앱이 하나의 브랜드 톤으로 이어지게 |
| **한글 퍼스트** | system prompt에서 "모든 UI 한국어"를 강제 → 생성된 앱도 한글 |
| **In-memory 세션** | v1 단순화. 영속화는 Phase 2(Supabase/Redis) 과제 |

---

## 11. 알려진 한계 & 다음 단계

- **서버 재시작 시 세션 증발**: In-memory Map 구조. 장기 과제라면 Redis/Supabase로 이전.
- **동시 실행 1 task**: `orchestrator.ts`가 ready task를 순차 처리 — DAG 병렬화하면 체감 속도 2~3배 가능.
- **preview 인라인 합치기**는 단순 문자열 치환 기반. `<link>` 속성 순서가 다르면 놓침 → DOM parser 기반으로 리팩토링 필요.
- **테스트는 manual_check만**: When/Then을 실제 headless 브라우저(Playwright)로 검증하는 단계를 붙이면 아이들에게 "진짜 녹색/빨간 체크" 경험 제공 가능.
- **시스템 프롬프트 튜닝**: 간단 프로젝트엔 잘 되지만 `phaser`·`p5` 게임류는 CDN 로드 타이밍 이슈 종종 발생.

---

## 12. 이 프로젝트의 포지션

무무학당 > 홈스쿨 수업 도구 스택에서 이 앱의 자리:

```
무무학당 커리큘럼
├── Teacher MooMoo (Gmail 수업 발송)          ← 지식 전달
├── Sharon/Erin/Aaron 융합수업 (월·수 16~18)  ← 개념 토론
└── MooMoo Grange Mini (이 앱)                ← 손으로 만들기 ★
```

**"이해 → 토론 → 직접 만들기"** 중 마지막 단계를 담당. 아이가 "내가 뭔가 만들고 싶다"는 욕구를 가졌을 때, 블록 30개 조립으로 실제 돌아가는 결과물을 얻고, 그 과정에서 CS 개념을 자연스럽게 흡수하게 하는 것이 이 도구의 존재 이유.
