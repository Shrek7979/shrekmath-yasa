# 수학사 야사 일력 — 상세 웹페이지 (`https://shrekmath-yasa.vercel.app/`)

수학사 야사 일력(2027학년도 · 2027. 3 ~ 2028. 2 · 366일)의 **QR 코드가 여는 한글 상세 웹페이지**입니다.
365편 1컷 만화의 **이야기 전문 · 판정 배지(실화 / 일부 각색 / 야사·낭설) · 검증된 해외 원문 출처**와
**2월 29일 윤년 특집**을 담았습니다. 빌드 도구가 필요 없는 **정적 사이트**(HTML + CSS + JS + 이미지)라서
그대로 올리면 끝납니다.

- 주소 규칙: `https://shrekmath-yasa.vercel.app/#001` ~ `#365`, `https://shrekmath-yasa.vercel.app/#leap`  (`?id=001` 형식도 같은 화면으로 열립니다)
- 휴대폰 우선(QR 스캔은 대부분 휴대폰) + 태블릿·PC 반응형
- 노안 배려: 기본 본문 18px, 고대비, 오른쪽 위 **가− / 가 / 가+** 글자 크기 조절(선택은 브라우저에 저장)

---

## 1. 폴더 구성

```
shrekmath-yasa/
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

- 365편 전수: 제목 · 인물 · 연도 · 한 줄 요약 · 이야기 전문 · 판정 배지 · 해외 원문 출처(새 탭)
- 판정 배지: **실화 303편 · 일부 각색 49편 · 야사·낭설 13편** (내부 편 번호는 화면에 표시하지 않음)
- 실시간 검색(제목·인물·연도·내용), 판정 필터, 1~15편 주제 필터
- 2월 29일 윤년 특집: "왜 4년에 한 번, 2월 29일일까" 4개 꼭지 + "숫자로 보는 윤년 — 400년의 달력"(판정표·400년 수치·2028년 달력·날짜 기준) + 원문 출처
- 이전/다음 이야기, 목록으로, 링크 복사, 키보드(← → Esc)
