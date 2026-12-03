# The Daily Issue (초안)

고2 학생용 게임형 영어 의견글(opinion column) 쓰기 앱입니다.
학생은 신입 기자가 되어 시사 이슈에 대한 칼럼을 블록별로 쓰고, Editor Penny의 힌트를 보며 스스로 고친 뒤 발행해요.

## 화면
- **Front Page**: 오늘의 이슈, 다른 주제 3개, 기자증(랭크·XP·연속 기록), 노력 배지
- **미션 4단계**: Briefing(배경 뉴스, 찬반, 한국어 메모) → Build(블록 쓰기 + Press Kit: 단어 → 표현 → 예시 문장) → Editor Check(모든 문제 하이라이트, 누르면 힌트 카드 1개씩, Hint 1→2→3) → Publish(Before/After, "AI helped me with")
- **My Notebook**: 내가 고친 문장, 모은 단어
- **My Newspaper**: 발행한 칼럼을 신문 지면으로 보기, 인쇄
- **Dress Up**: XP로 캐릭터 꾸미기
- **Teacher View**: 기록 보기(읽기 전용) + CSV 다운로드

## Vercel에 배포하기 (가장 쉬운 방법)
1. 이 폴더를 GitHub 새 저장소에 올립니다. (GitHub 웹에서 "Add file → Upload files"로 폴더 안 파일들을 끌어다 놓아도 돼요. `node_modules`는 올리지 마세요.)
2. https://vercel.com 에 GitHub로 로그인 → **Add New → Project** → 방금 만든 저장소 **Import**
3. Framework는 자동으로 **Vite**로 잡혀요. 그대로 **Deploy**.
4. (선택, AI 피드백 켜기) Vercel 프로젝트 → **Settings → Environment Variables**에
   - `GEMINI_API_KEY` = Google AI Studio(https://aistudio.google.com/apikey)에서 받은 키
   - 저장한 뒤 **Deployments → Redeploy**

키를 넣지 않아도 앱은 동작해요. 이때 Editor Penny는 앱에 들어 있는 규칙 검사기(오프라인 모드)로 복수형, be+과거분사, 부사(-ly), 비교급, 관사, 과거 시제, 주어-동사 일치, 철자, 연결어(However, In conclusion) 누락 등을 찾아요.
키를 넣으면 Gemini(기본 `gemini-3.5-flash-lite`, 안 되면 다른 최신 모델로 자동 전환)가 피드백을 만들고, 응답이 12초 넘게 없으면 자동으로 오프라인 모드로 바뀌어요.

## 내 컴퓨터에서 실행
```bash
npm install
npm run dev
```
(`/api/penny`는 Vercel에서만 동작해요. 로컬에서 AI까지 테스트하려면 `npx vercel dev`를 쓰세요.)

## 초안의 한계 / 다음 단계
- 기록은 **브라우저(localStorage)** 에 저장돼요. 그래서 Teacher View에는 같은 기기에서 쓴 기록만 보여요. 실제 수업용으로 쓰려면 Firebase(Google 로그인 + Firestore)를 연결해서 교사 이메일만 Teacher View를 보게 바꿔야 해요.
- 미션 내용(배경 뉴스, Press Kit 단어·표현·예시)은 `src/lib/content.js`에서 고칠 수 있어요.
- Editor Penny의 프롬프트는 `api/penny.js`, 오프라인 규칙은 `src/lib/penny.js`에 있어요.
