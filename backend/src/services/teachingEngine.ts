import type { TeachingMoment } from './sessionStore.js';

const curriculum: Record<string, TeachingMoment> = {
  task_decomposition: {
    concept: '작업 분해',
    headline: '🧩 큰 문제를 작은 조각으로 나누기',
    explanation: '레고 블록으로 성을 만들 때처럼, 프로그래머들은 큰 프로젝트를 작고 다루기 쉬운 조각으로 나눠요. 각 조각이 하나씩 잘 만들어지면, 합쳤을 때 멋진 결과가 되지!',
    tellMeMore: '이걸 "분해(Decomposition)"라고 해요 — 컴퓨팅 사고력의 네 가지 기둥 중 하나예요. 전문 소프트웨어 엔지니어들이 매일 하는 일이랍니다!',
  },
  html_structure: {
    concept: 'HTML 구조',
    headline: '🏗️ 웹 페이지의 뼈대',
    explanation: 'HTML은 웹 페이지의 뼈대 같은 거예요. 브라우저에게 페이지에 뭐가 있는지 알려줘요 — 제목, 문단, 버튼, 그림 같은 것들이요. 건물의 설계도라고 생각하면 돼!',
    tellMeMore: 'HTML은 HyperText Markup Language의 줄임말이에요. 1991년에 팀 버너스리가 과학 문서를 공유하려고 만들었대요.',
  },
  css_styling: {
    concept: 'CSS 스타일링',
    headline: '🎨 예쁘게 꾸미기',
    explanation: 'CSS는 웹 페이지의 페인트와 장식 같은 거예요. 색깔, 크기, 글씨체, 배치를 조절해요. HTML이 집을 짓는 거라면, CSS는 예쁘게 꾸미는 거야!',
    tellMeMore: 'CSS는 Cascading Style Sheets의 줄임말이에요. "Cascading(계단식)"이란 규칙이 폭포수처럼 흘러내린다는 뜻 — 더 구체적인 규칙이 일반 규칙보다 우선해요.',
  },
  javascript_logic: {
    concept: '자바스크립트 로직',
    headline: '⚡ 움직이게 만들기',
    explanation: '자바스크립트는 웹 페이지에 생명을 불어넣어요! 버튼을 클릭하거나, 마우스를 움직이거나, 뭔가 입력할 때 어떤 일이 일어나게 해주는 두뇌 역할이에요.',
    tellMeMore: '자바스크립트는 1995년에 브렌던 아이크가 단 10일 만에 만들었어요. 지금은 세계에서 가장 인기 있는 프로그래밍 언어랍니다!',
  },
  variables: {
    concept: '변수',
    headline: '📦 정보를 상자에 담기',
    explanation: '변수는 이름표가 붙은 상자 같은 거예요. 이름을 붙이고(예: "점수", "이름") 그 안에 값을 넣어요. 언제든 상자 안의 내용을 바꿀 수 있어!',
    tellMeMore: '상자에도 종류가 있어요: "let"은 바뀔 수 있는 값, "const"는 안 바뀌는 값이에요. "var"는 옛날 방식이라 요즘은 잘 안 써요.',
  },
  functions: {
    concept: '함수',
    headline: '🔧 재사용 가능한 레시피',
    explanation: '함수는 요리 레시피 같은 거예요 — 한번 순서를 적어놓고 이름을 붙이면, 그 이름만 말하면 언제든 그 순서대로 실행할 수 있어요. 다시 쓸 필요 없지!',
    tellMeMore: '함수는 "재료"(매개변수)를 받아서 "요리"(반환값)를 돌려줄 수 있어요. 코드를 깔끔하고 재사용하기 쉽게 만들어줘요.',
  },
  events: {
    concept: '이벤트 처리',
    headline: '👆 이런 일이 생기면, 저렇게 해!',
    explanation: '이벤트는 일어나는 일들이에요 — 버튼 클릭, 키보드 누르기, 페이지 로딩 완료 같은 거요. 이벤트 핸들러는 "이게 일어나면, 저걸 해!"라고 지시하는 거예요.',
    tellMeMore: '이걸 "이벤트 기반 프로그래밍"이라고 해요. 코드가 기다리면서 이벤트를 듣고 있다가, 반응해요. 거의 모든 앱이 이런 식으로 동작해요!',
  },
  testing: {
    concept: '소프트웨어 테스트',
    headline: '🧪 잘 되는지 확인하기',
    explanation: '테스트는 숙제를 내기 전에 검토하는 것과 같아요. 어떤 결과가 나와야 하는지 생각하고, 직접 해보고, 맞는지 확인해요. 잘못된 게 있으면 다른 사람이 보기 전에 고치면 돼!',
    tellMeMore: '전문 개발자들은 가끔 코드를 쓰기 전에 테스트를 먼저 만들어요 — 이걸 테스트 주도 개발(TDD)이라고 해요. 테스트가 버그를 일찍 잡아줘요.',
  },
  deployment: {
    concept: '배포',
    headline: '🚀 세상에 내 작품을 보여주기',
    explanation: '배포는 내 컴퓨터에 있는 프로젝트를 다른 사람들도 볼 수 있는 곳에 올리는 거예요. 내가 만든 작품을 냉장고에 붙여서 온 가족이 감상할 수 있게 하는 것처럼!',
    tellMeMore: '웹 앱은 서버라는 특별한 컴퓨터에 배포해요 — 항상 켜져 있고 인터넷에 연결된 컴퓨터예요. Vercel이나 Netlify 같은 서비스가 이걸 아주 쉽게 만들어줘요.',
  },
  iteration: {
    concept: '반복 개선',
    headline: '🔄 할 때마다 더 나아지기',
    explanation: '반복(Iteration)은 같은 걸 계속하면서 매번 더 좋게 만드는 거예요. 첫 번째가 완벽할 필요 없어요 — 만들고, 테스트하고, 배우고, 개선하기. 한 바퀴 돌 때마다 더 좋아져!',
    tellMeMore: '구글 같은 큰 회사도 완벽하지 않은 소프트웨어를 먼저 출시하고 계속 개선해요. Gmail은 "베타" 딱지를 5년이나 붙이고 있었대요!',
  },
  dom: {
    concept: 'DOM',
    headline: '🌳 웹 페이지 가족 나무',
    explanation: 'DOM(Document Object Model)은 웹 페이지의 모든 것을 가족 나무처럼 정리한 거예요. 자바스크립트가 이걸 사용해서 텍스트를 바꾸거나, 아이템을 추가하거나, 숨기거나 해요.',
    tellMeMore: '자바스크립트가 DOM을 바꾸면, 브라우저가 즉시 화면을 다시 그려요. 그래서 페이지를 새로고침하지 않아도 것들이 움직이고, 나타나고, 사라지는 거예요!',
  },
};

const eventToConceptMap: Record<string, string[]> = {
  plan_ready: ['task_decomposition'],
  task_started: ['iteration'],
  first_html: ['html_structure', 'dom'],
  first_css: ['css_styling'],
  first_js: ['javascript_logic', 'variables', 'functions', 'events'],
  test_run: ['testing'],
  deploy_start: ['deployment'],
};

const shown = new Set<string>();

export function getTeachingMoments(event: string): TeachingMoment[] {
  const concepts = eventToConceptMap[event] || [];
  const moments: TeachingMoment[] = [];
  for (const concept of concepts) {
    if (shown.has(concept)) continue;
    const moment = curriculum[concept];
    if (moment) {
      shown.add(concept);
      moments.push(moment);
    }
  }
  return moments;
}

export function resetTeaching(): void {
  shown.clear();
}
