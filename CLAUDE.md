# 코딩 규칙 (Coding Conventions)

## 프로젝트 개요
- 순수 HTML/CSS/JavaScript로 구성된 SPA (Single Page Application)
- 외부 라이브러리 없이 vanilla JS만 사용
- LocalStorage를 통한 데이터 영속성

## 파일 구조
```
miracle_morning/
├── index.html          # 메인 HTML (모든 뷰 포함)
├── css/
│   └── style.css       # 전체 스타일
└── js/
    ├── app.js          # 앱 초기화 (진입점)
    ├── storage.js      # 데이터 관리
    ├── router.js       # 라우팅
    └── [view].js       # 각 뷰 모듈
```

## JavaScript 규칙

### 모듈 패턴
- 모든 JS 파일은 IIFE(즉시실행함수) 모듈 패턴 사용
- 전역 네임스페이스 오염 방지

```javascript
const ModuleName = (function() {
    // private 변수
    let privateVar = null;

    // public 메서드
    function init() { }
    function update() { }

    return {
        init,
        update
    };
})();
```

### 네이밍 규칙
- **변수/함수**: camelCase (`getUserData`, `isRunning`)
- **상수**: UPPER_SNAKE_CASE (`DEFAULT_ROUTINES`, `STORAGE_KEY`)
- **모듈**: PascalCase (`Storage`, `Dashboard`, `Router`)
- **CSS 클래스**: kebab-case (`progress-ring`, `nav-item`)
- **data 속성**: kebab-case (`data-view`, `data-action`)

### 함수 규칙
- 함수는 한 가지 역할만 수행
- `handle` 접두사: 이벤트 핸들러 (`handleClick`, `handleRouteChange`)
- `update` 접두사: 뷰 갱신 함수 (`updateDisplay`, `updateProgress`)
- `get/set` 접두사: 데이터 접근자 (`getRoutines`, `setPhase`)

### DOM 접근
- `init()` 함수에서 DOM 요소를 `elements` 객체에 캐싱
- `document.querySelector` 사용 (ID보다 클래스 선호)

```javascript
let elements = {};

function init() {
    elements = {
        button: document.querySelector('.my-button'),
        list: document.querySelector('.my-list')
    };
}
```

## CSS 규칙

### CSS 변수
- 색상, 간격, 반경 등은 `:root`에 CSS 변수로 정의
- `--` 접두사 사용

```css
:root {
    --bg-primary: #FAFAFA;
    --spacing-md: 16px;
    --radius-md: 12px;
}
```

### 클래스 네이밍 (BEM 변형)
- 컴포넌트: `.component-name`
- 요소: `.component-name-element`
- 상태: `.component-name.active`, `.component-name.completed`

```css
.routine-item { }
.routine-item-checkbox { }
.routine-item.completed { }
```

### 반응형
- 모바일 우선 (Mobile-first)
- `max-width: 480px` 기준
- 미디어 쿼리는 파일 하단에 배치

## HTML 규칙

### 구조
- 시맨틱 태그 사용 (`<header>`, `<main>`, `<nav>`, `<section>`)
- 뷰는 `<section class="view">` 로 구분
- `data-*` 속성으로 JS에서 사용할 데이터 전달

### 접근성
- 버튼에 의미있는 텍스트 또는 `aria-label`
- 폼 요소에 연관된 `<label>`

## 데이터 관리

### LocalStorage 키
- 단일 키 사용: `miracleMorning`
- JSON 형태로 저장

### 데이터 구조
```javascript
{
    routines: [...],      // 루틴 목록
    dailyLogs: {...},     // 날짜별 완료 기록
    settings: {...}       // 사용자 설정
}
```

### Storage 모듈 사용
- 직접 `localStorage` 접근 금지
- 항상 `Storage` 모듈의 메서드 사용

```javascript
// Good
Storage.getRoutines();
Storage.toggleRoutineCompletion(id);

// Bad
localStorage.getItem('miracleMorning');
```

## 이벤트 처리

### 이벤트 바인딩
- `init()` 함수에서 이벤트 리스너 등록
- 동적 요소는 이벤트 위임 사용

```javascript
// 이벤트 위임
elements.list.addEventListener('click', (e) => {
    const item = e.target.closest('.item');
    if (item) handleItemClick(item);
});
```

### 뷰 전환 시 정리
- 타이머, 인터벌 등은 `cleanup()` 함수에서 정리
- Router가 뷰 전환 시 이전 뷰의 `cleanup()` 호출

## 주석 규칙
- 파일 상단에 모듈 설명 주석
- 복잡한 로직에만 주석 추가
- TODO 주석은 `// TODO:` 형식

```javascript
// Timer Module - 타이머 기능 관리
const Timer = (function() {
    // ...
})();
```
