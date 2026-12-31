# Light Portfolio — Jekyll Theme

흰 배경 / 검정 텍스트 / 사이언(#00B4D8) 포인트의 개인 블로그·포트폴리오 테마입니다.
GitHub Pages에 그대로 올릴 수 있습니다.

---

## 1. 파일 구조

```
.
├── _config.yml                 # 사이트 정보·네비·히어로 문구·토픽 목록
├── Gemfile
├── index.html                  # 홈 (히어로 + 토픽 필터 + 최신 글 + 사이드바)
├── blog.html                   # /blog/  논문 리뷰 외 글 (하위 탭: 공부·수업 / 프로젝트·회고 / 테크 뉴스 / 정보)
├── papers.html                 # /papers/  논문 리뷰 모음 (paper_review: true 인 글, 카테고리별)
├── about.md                    # /about/
├── contact.md                  # /contact/
├── 404.html
├── _layouts/
│   ├── default.html            # 공통 뼈대 (head + header + main + footer)
│   ├── post.html               # 글 상세 (본문 + 사이드바 + 이전/다음)
│   └── page.html               # 일반 페이지
├── _includes/
│   ├── head.html               # 메타·OG·폰트 preconnect·CSS 링크
│   ├── header.html             # 로고 / 네비 / 검색 / 햄버거
│   ├── hero.html               # 히어로 섹션
│   ├── topics.html             # 알약형 태그 필터 버튼
│   ├── post-card.html          # 글 카드 한 장
│   ├── sidebar.html            # 프로필 / Tags(_config.yml의 연구 키워드)
│   ├── footer.html
│   ├── figure.html             # 캡션 달린 이미지
│   └── icon.html               # SVG 아이콘 모음
├── _posts/
│   ├── blog/                   # 블로그 글 (paper_review: false)
│   │   ├── study/              #   공부·수업
│   │   ├── project/            #   프로젝트·회고
│   │   ├── news/               #   테크 뉴스
│   │   └── info/               #   정보
│   └── papers/                 # 논문 리뷰 (paper_review: true)
└── assets/
    ├── css/main.css            # 전체 스타일 (CSS 변수 기반)
    ├── js/main.js              # 필터 · 검색 · 모바일 메뉴
    └── images/                 # 글에 넣을 이미지
```

## 2. 실행

```bash
bundle install
bundle exec jekyll serve
# http://localhost:4000
```

## 3. 색상 바꾸기

`assets/css/main.css` 상단 `:root` 블록 한 곳만 고치면 전체에 반영됩니다.

```css
:root {
  --color-bg:           #FFFFFF;  /* 페이지 배경 */
  --color-surface:      #FFFFFF;  /* 카드 배경 */
  --color-surface-alt:  #F4F8FB;  /* 은은한 블록 배경 */
  --color-text:         #000000;  /* 본문·제목 */
  --color-text-muted:   #6B6B6B;  /* 요약문·캡션 */
  --color-border:       #E3E6E8;  /* 카드 테두리·구분선 */
  --color-primary:      #00B4D8;  /* 포인트 컬러 */
  --color-primary-deep: #0090AE;  /* hover */
  --color-primary-soft: rgba(0,180,216,.10); /* 배지 배경 */
}
```

일러스트 SVG도 `var(--color-primary)`를 쓰므로 포인트 컬러를 바꾸면 그림도 같이 바뀝니다.

## 4. 폰트 (Poppins + Pretendard)

```css
--font-sans: "Poppins", "Pretendard Variable", Pretendard, system-ui, sans-serif;
```

**Poppins를 앞에 둔 것이 의도한 순서입니다.** 브라우저의 폰트 폴백은 글자 단위로 동작합니다.
Poppins에는 한글 글리프가 없으므로 한글은 자동으로 다음 순위인 Pretendard가 맡습니다.
반대로 Pretendard를 앞에 두면 Pretendard가 라틴 글리프도 가지고 있어 영문까지 Pretendard로 렌더링됩니다.

한글이 대부분인 문단에서 서체를 Pretendard로 통일하고 싶다면 `.lang-ko` 클래스나
`lang="ko"` 속성을 붙이세요. (`:lang(ko), .lang-ko { font-family: var(--font-ko); }`)

## 5. 글 쓰기

`_posts/blog/<탭 id>/YYYY-MM-DD-slug.md` (예: `_posts/blog/study/`, 논문 리뷰는 `_posts/papers/`)

폴더는 파일 정리용입니다. 어느 탭에 나올지는 폴더가 아니라 아래 front matter로 정해지고, 글 주소도 폴더와 상관없습니다.

```yaml
---
title: "글 제목"
date: 2026-07-20 10:00:00 +0900
categories: [news]         # Blog 하위 탭 id 또는 논문 카테고리 (카드 배지에도 쓰입니다)
tags: [React, JavaScript]  # 홈 화면 토픽 필터 대상
paper_review: false        # true면 Paper Review 탭, false면 Blog 탭에 나옵니다
summary: "카드에 보일 2~3줄 요약. 생략하면 본문 앞부분을 자동으로 씁니다."
read_time: "6분"
published: false           # 이 줄이 있으면 웹사이트에 올라가지 않습니다 (작성 중인 글 보관용)
---
```

### 어느 탭에 나오나

| 글 종류 | front matter | 나오는 곳 |
| --- | --- | --- |
| 공부·수업 | `paper_review: false`, `categories: [study]` | Blog › 공부·수업 |
| 프로젝트·회고 | `paper_review: false`, `categories: [project]` | Blog › 프로젝트·회고 |
| 테크 뉴스 | `paper_review: false`, `categories: [news]` | Blog › 테크 뉴스 |
| 정보 | `paper_review: false`, `categories: [info]` | Blog › 정보 |
| 논문 리뷰 | `paper_review: true`, `categories: [FDP]` 등 논문 주제 | Paper Review › 해당 카테고리 |

- Blog 하위 탭 목록은 `_config.yml`의 `blog_sections`에서 바꿉니다. 한 줄 추가하면 탭이 하나 늘어납니다.
- Paper Review의 카테고리 버튼은 논문 글의 `categories`에서 자동으로 만들어집니다.
- `/blog/#project`처럼 주소에 탭 id를 붙이면 그 탭이 열린 채로 들어갑니다.

### 이미지 넣기

이미지 폴더는 `_posts/`와 같은 구조로 둡니다. 글이 있는 폴더와 같은 경로 아래에 글마다 폴더를 하나씩 만들어 넣습니다.

```
_posts/                          assets/images/
├── blog/                        ├── blog/
│   ├── info/                    │   ├── info/
│   ├── news/                    │   ├── news/
│   ├── project/                 │   ├── project/
│   │   └── 26-12-14-capstone…   │   │   └── capstone/
│   │                            │   │       ├── arch.png
│   │                            │   │       └── demo.jpg
│   └── study/                   │   └── study/
└── papers/                      └── papers/
```

**캡션이 필요 없을 때** — 일반 마크다운

```markdown
![시스템 구조도](/assets/images/blog/project/capstone/arch.png)
```

**캡션·크기를 지정할 때** — `figure.html` include

```liquid
{% include figure.html src="blog/project/capstone/arch.png" alt="시스템 구조도" caption="그림 1. 전체 구조" %}
{% include figure.html src="blog/project/capstone/demo.jpg" caption="데모 화면" width="480px" %}
```

| 매개변수 | 설명 |
| --- | --- |
| `src` | `assets/images/` 기준 경로. `/`나 `http`로 시작하면 그대로 씁니다 |
| `alt` | 대체 텍스트. 생략하면 `caption`을 씁니다 |
| `caption` | 이미지 아래 설명 (마크다운 사용 가능) |
| `width` | 최대 너비 (`480px`, `60%` 등). 생략하면 본문 폭에 맞춥니다 |

파일 이름은 영문·숫자·하이픈으로 짓는 것이 안전합니다. (한글·공백은 URL 인코딩 문제가 생길 수 있습니다)

## 6. 토픽 필터 · 검색

- 필터 버튼은 그 페이지 목록에 실제로 나오는 글의 태그로만 만들어서, 눌렀는데 글이 없는 버튼은 생기지 않습니다.
  (홈은 최신 `home_post_limit`개 글의 태그, Paper Review는 논문 리뷰의 카테고리)
- `topics.visible_count` 개까지만 보이고 나머지는 **More…** 버튼으로 펼쳐집니다.
- 검색은 헤더 돋보기 아이콘 → 현재 페이지 글 목록을 제목·요약·태그로 걸러냅니다.
  선택된 태그와 검색어는 AND로 함께 적용되고, Esc로 닫힙니다.
- `/#react` 처럼 해시로 들어오면 해당 태그가 자동 선택됩니다.
- 사이드바 Tags는 `_config.yml`의 `sidebar.research_tags`를 그대로 보여 주는 고정 목록이고, 링크는 없습니다.

## 7. 반응형

| 구간 | 동작 |
| --- | --- |
| 데스크톱 (1025px~) | 본문 + 320px 사이드바 2단, 사이드바 sticky |
| 태블릿 (~1024px) | 1단 스택, 사이드바 위젯이 가로로 나열 |
| 모바일 (~768px) | 네비게이션이 햄버거 드로어로 전환, 버튼 전폭 |

## 8. 배포

1. `_config.yml`의 `url`, `baseurl`, `title`, `author`, `social`을 수정합니다.
   - `username.github.io` 저장소라면 `baseurl: ""`
   - `username.github.io/blog` 형태라면 `baseurl: "/blog"`
2. 저장소에 push → Settings → Pages → Source를 `main` 브랜치로 지정합니다.

## 9. 다크 모드를 나중에 추가한다면

요청대로 라이트 단일 테마로만 만들었고, 헤더의 테마 토글 버튼은 주석 처리해 두었습니다.
추가하려면 `_includes/header.html`의 주석을 풀고, `main.css`에
`[data-theme="dark"] { --color-bg: #0D0F12; --color-text: #E3E6E8; ... }` 한 벌을 더 정의한 뒤
`<html>`의 `data-theme` 값을 토글하면 됩니다.
