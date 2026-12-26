# 수학사 야사 일력 — 상세 웹페이지 (`https://shrekmath-yasa.vercel.app/`)

수학사 야사 일력(2027학년도 · 2027. 3 ~ 2028. 2 · 366일)의 **QR 코드가 여는 한글 상세 웹페이지**입니다.
365편 1컷 만화마다 **한눈에 보기 · 자세한 이야기 · 원문 번역·요약 · 팩트체크 · 수학 한 걸음 · 출처 원문 바로가기**를
한 페이지에 담았고, **2월 29일 윤년 특집**도 같은 구성으로 보강했습니다.
빌드 도구가 필요 없는 **정적 사이트**(HTML + CSS + JS + 이미지)라서 그대로 올리면 끝납니다.

> **v4.2 (2026-12-26)** — 이야기 13편(28·69·109·117·135·138·192·208·224·229·237·244·247)의 설명 문장을 바로잡고 192번 카드 자막을 고쳤습니다.
>
> **v4.1 (2026-12-26)** — 수식 전수 점검: 이야기 18편의 수식·수치를 바로잡고, 만화 카드 9장(23·38·192·199·291·328·329·338·355)의
> 글자를 고쳐 다시 그렸습니다. 이 수정은 저장소에만 있으므로 원본(`stories_365.json`, `cards_clean/`)에서 다시 만들면 사라집니다.
>
> **v4 (2026-12-26)** — 이야기 57편을 새 글과 만화로 교체했습니다. v3의 첨자 표기와 디자인은 유지하고,
> 85번의 베르누이 수 공식을 x/(eˣ−1)로 바로잡았습니다. 같은 이름의 이미지를 바꿀 때는 `app.js` 이미지 주소와
> `index.html` 의 `?v=` 숫자를 올려야 이전 캐시가 보이지 않습니다.
>
> **v3 (2026-12-26)** — 수식 표기를 위·아래 첨자로 정리하고(데이터의 `^{…}`·`_{…}` 는 `app.js` 의 `rich()` 가 첨자로 표시),
> 카드의 컬러 좌측 보더를 없앴습니다.
>
> **v2 (2026-12-26)** — 365편 전부에 `story_full`(자세한 이야기) · `source_digest`(원문 번역·요약) ·
> `fact_check`(팩트체크) · `math_note`(수학 한 걸음)를 넣고, 출처는 **실제로 열어 확인한 페이지만**
> 제목·URL과 함께 표시합니다. ZIP은 루트에 `index.html` · `assets/` · `data/` · `images/` · `favicon.svg` ·
> `vercel.json` · `README.md` 가 바로 오도록 만들었습니다(Vercel/GitHub에 그대로 업로드).

- 주소 규칙: `https://shrekmath-yasa.vercel.app/#001` ~ `#365`, `https://shrekmath-yasa.vercel.app/#leap`  (`?id=001` 형식도 같은 화면으로 열립니다)
- 휴대폰 우선(QR 스캔은 대부분 휴대폰) + 태블릿·PC 반응형
- 노안 배려: 기본 본문 18px, 고대비, 오른쪽 위 **가− / 가 / 가+** 글자 크기 조절(선택은 브라우저에 저장)

---

## 1. 폴더 구성

```
(압축을 푼 폴더 — ZIP 루트)
├── index.html            ← 첫 화면 (목록 + 상세를 한 파일에서 전환)
├── assets/
│   ├── style.css         ← 디자인 (달력과 같은 팔레트)
│   └── app.js            ← 검색 · 필터 · 상세 화면 · 해시 주소(#001) 처리
├── data/
│   ├── stories.js        ← 365편 + 윤년 특집 데이터 (페이지가 읽는 파일)
│   └── stories.json      ← 같은 내용의 JSON (참고용)
├── images/               ← 365편 만화 JPEG (720px 폭) + images/thumb/ (목록용 240px)
├── favicon.svg
├── vercel.json           ← 이미지 캐시 설정 (없어도 동작합니다)
└── README.md             ← 이 안내문
```

> `data/stories.js` 와 `images/` 는 원본(`stories_365.json`, `cards_clean/`)에서 자동으로 만든 파일입니다.
> 직접 고치기보다는 아래 "고칠 때"를 참고해 다시 생성하세요.

---

## 2. Vercel에 올리기 (1분, 두 가지 방법 중 편한 쪽)

**준비물:** GitHub 계정, Vercel 계정(무료, GitHub으로 로그인하면 됩니다).
프로젝트 이름을 **`shrekmath-yasa`** 로 만들면 주소가 정확히 `https://shrekmath-yasa.vercel.app/` 가 되어 QR 코드와 맞습니다.

### 방법 A — GitHub에 올리고 Vercel과 연결 (추천, 나중에 수정하기도 쉬움)

1. GitHub에서 **New repository** → Repository name에 `shrekmath-yasa` 입력 → **Public**(또는 Private, 둘 다 무료 배포 가능) → **Create repository**.
2. 저장소 화면에서 **Add file → Upload files** 를 누르고, 이 폴더(`shrekmath-yasa`) 안의 **모든 파일과 폴더**를 끌어다 놓습니다.
   (폴더째 끌어다 놓으면 `assets`, `data`, `images` 가 그대로 들어갑니다. 파일이 많아 브라우저 업로드가 느리면 GitHub Desktop 앱을 쓰면 편합니다.)
3. 아래 **Commit changes** 를 누릅니다.
4. <https://vercel.com/new> 에서 방금 만든 저장소 `shrekmath-yasa` 오른쪽 **Import** 를 누릅니다.
5. 설정은 **아무것도 바꾸지 말고** 그대로 둡니다 (Framework Preset: `Other`, Build Command: 비움, Output Directory: 기본값) → **Deploy**.
6. 1분쯤 뒤 `https://shrekmath-yasa.vercel.app/` 이 열립니다. 휴대폰으로 `…/#001`, `…/#leap` 을 열어 확인하세요.

### 방법 B — Vercel 화면에 폴더를 그대로 올리기 (GitHub 없이)

1. <https://vercel.com/new> 에서 아래쪽 **Deploy from your local folder** / **Upload** 안내를 따라, 압축을 푼 `shrekmath-yasa` 폴더를 끌어다 놓습니다.
2. 프로젝트 이름을 `shrekmath-yasa` 로 지정하고 **Deploy**.
3. (명령줄을 쓴다면) 이 폴더에서 `npx vercel --prod` 를 실행하고 프로젝트 이름을 `shrekmath-yasa` 로 정하면 됩니다.

### 올린 뒤 확인

- `https://shrekmath-yasa.vercel.app/#001` → 로피탈의 정리 이야기가 바로 열림
- `https://shrekmath-yasa.vercel.app/#014` → 다른 편이 열리고 목록으로 / 이전·다음이 되는지
- `https://shrekmath-yasa.vercel.app/#365` → 마지막 편, 다음 버튼이 "윤년 특집"으로 이어지는지
- `https://shrekmath-yasa.vercel.app/#leap` → 2월 29일 윤년 특집
- 목록에서 검색("튜링"), 판정 필터(야사·낭설), 주제 필터(1~15편), 글자 크기(가+ / 가−) 동작

---

## 3. 주소(도메인)를 바꾸고 싶을 때

QR 코드와 PDF 안의 링크는 모두 **한 곳의 상수**에서 나옵니다:

```
work/calendar_2027/qr_util.py   ←  BASE_URL = 'https://shrekmath-yasa.vercel.app/'
```

1. Vercel 프로젝트 설정 → **Settings → Domains** 에서 원하는 주소(예: `yasa.example.com`)를 연결합니다.
2. 위 `BASE_URL` 한 줄을 새 주소로 고칩니다 (`https://` 와 끝의 `/` 를 꼭 포함).
3. 아래를 차례로 다시 실행하면 **QR 366개 · 인쇄용 PDF · 가로모드 디지털 PDF · 이 웹패키지** 가 새 주소로 다시 만들어집니다.
   ```
   python3 work/calendar_2027/gen_qr_pngs.py
   python3 work/calendar_2027/build_yasa_web.py
   python3 work/calendar_2027/build_pdf_2027_print_qr.py
   python3 work/calendar_2027/build_pdf_2027_digital_qr.py
   ```
   (웹페이지 자체는 상대 주소만 쓰므로 주소가 바뀌어도 그대로 동작합니다. 바뀌는 것은 **QR·PDF에 인쇄된 링크**입니다.)

---

## 4. 고칠 때

- **이야기 내용을 고치려면**: 원천 데이터 `work/math_cartoons/data/stories_365.json` 을 고친 뒤
  `python3 work/calendar_2027/build_yasa_web.py` 를 다시 실행 → `work/yasa_web/` 과 `downloads/shrekmath-yasa-web.zip` 이 새로 만들어집니다.
- **디자인 색·글자는**: `assets/style.css` (맨 위 `:root` 의 색 변수), 문구는 `index.html`.
- **로컬에서 미리 보기**: 이 폴더에서 `python3 -m http.server 8000` 실행 → 브라우저에서 `http://localhost:8000/#001`.
  (`index.html` 을 더블클릭해도 목록은 열리지만, `#001` 같은 해시 이동은 간단한 서버로 여는 것이 가장 확실합니다.)

---

## 5. 이 페이지에 담긴 것

- 365편 전수 — 편당 한 페이지: ① 배지 · 제목 · 인물·연도 · 만화 이미지 ② **한눈에 보기**(핵심 1~2문장)
  ③ **자세한 이야기**(배경 → 전개 → 결말) ④ **원문 번역·요약**(출처 원문의 핵심 문장을 한국어로 번역·요약)
  ⑤ **팩트체크**(판정 근거) ⑥ **수학 한 걸음**(개념·공식·수업 질문) ⑦ **출처 원문 바로가기**(제목 + URL, 새 탭)
  ⑧ 이전 편 / 목록 / 다음 편
- 편당 본문 분량(요약+이야기+원문 요약+팩트체크+수학 한 걸음): 중앙값 약 830자, 최소 581자, 최대 1,526자
- 출처: 실제로 열어 본 링크만 — 477개 URL(편당 1~2개, Wikipedia · MacTutor · MathWorld · arXiv · 대학 자료 등)
- 판정 배지: **실화 303편 · 일부 각색 49편 · 야사·낭설 13편** (내부 편 번호는 화면에 표시하지 않음)
- 실시간 검색(제목·인물·연도·내용·원문 요약), 판정 필터, 1~15편 주제 필터, 페이지 안 차례 버튼(한눈에 보기 → 출처)
- 2월 29일 윤년 특집: 한눈에 보기 + 원문 번역·요약 + 팩트체크 + 수학 한 걸음 + "왜 4년에 한 번, 2월 29일일까"
  5개 꼭지 + "숫자로 보는 윤년 — 400년의 달력"(판정표·400년 수치·2028년 달력·날짜 기준) + 출처
- 노안 배려: 본문 18px 이상, 고대비, 가−/가/가+ 글자 크기 조절
- 이전/다음 이야기, 목록으로, 링크 복사, 키보드(← → Esc)
