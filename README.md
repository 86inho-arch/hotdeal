# 🔥 오늘의꿀딜 — 원클릭 핫딜 허브

틱톡·인스타그램 프로필 바이오에 고정하는 **단일 주소**용 모바일 퍼스트 핫딜 모음 페이지입니다.
사진·제목·가격 어디를 눌러도 쿠팡 파트너스 단축 링크로 새 창에서 바로 이동합니다.

- 라이브: https://86inho-arch.github.io/hotdeal/
- 저장소: https://github.com/86inho-arch/hotdeal
- 배포: GitHub Pages — `main` 브랜치 루트(`/`)를 그대로 서빙. 빌드 도구 없음(정적 HTML/CSS/JS).

## 폴더 구조

```
index.html            # 페이지 뼈대 (헤더·검색/필터·푸터·쿠팡 파트너스 고지문)
css/style.css         # 모바일 퍼스트 스타일
js/app.js             # data/deals.json 을 fetch 해서 카드 렌더링·검색·회차 필터
data/deals.json       # ★ 핫딜 데이터 (자동 발행 시 여기만 갱신)
images/<회차 id>/<순번>_<키>_640.jpg   # 1:1(640×640) 상품 이미지
.nojekyll             # GitHub Pages Jekyll 처리 생략
```

## 매 회차 자동 갱신 방법 (`🔥 핫딜 자동 발행` 08:00 / 20:00)

1. 새 회차 id를 `YYYY-MM-DD-HH` 형식으로 정한다(예: `2026-12-22-20`).
2. `downloads/hotdeal-auto/<회차 id>/` 의 1:1 이미지 6장을 `images/<회차 id>/` 로 복사하고, 파일명을 `<idx>_<key>_640.jpg` 로 맞춘다.
3. `data/deals.json` 의 `rounds` **맨 앞에** 새 회차 객체를 추가하고(최신이 위), `updated_at` 을 현재 시각(ISO 8601, `+09:00`)으로 바꾼다.
   - 오래된 회차는 최근 6개 정도만 남기고 잘라도 된다.
4. `git add -A && git commit -m "deals: 2026-12-22 20시" && git push` → 1~2분 뒤 Pages에 반영.
5. `js/app.js` 가 `rounds` 를 `id` 내림차순으로 정렬하므로 순서가 조금 틀려도 최신 회차가 맨 위에 온다.

## `data/deals.json` 스키마

```jsonc
{
  "updated_at": "2026-12-22T08:15:00+09:00",   // 페이지 헤더 "마지막 업데이트" 표시용 (ISO 8601, KST)
  "disclosure": "이 포스팅은 쿠팡파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
  "price_note": "※ 가격·재고는 수시로 변동될 수 있습니다.",
  "rounds": [                                   // 최신 회차가 첫 번째
    {
      "id": "2026-12-22-08",                    // 회차 id = 이미지 폴더명 (YYYY-MM-DD-HH)
      "label": "12/22 08시",                     // 짧은 라벨
      "date": "2026-12-22",                     // YYYY-MM-DD (제목의 "12월 22일 (화)" 계산용)
      "slot": "08시",                            // 회차 시간대 — 필터 버튼 "최신 08시"
      "measured_at": "가격 실측 기준: 2026-12-22 08:10~08:12 KST",
      "items": [
        {
          "idx": 1,                             // 순번 1~6 → 카드 순번 뱃지·이미지 파일명
          "key": "cola",                        // 상품 키 → 이미지 파일명 `<idx>_<key>_640.jpg`
          "title": "코카콜라 오리지널 무라벨, 370ml, 24개",   // 카드 제목(정식 상품명)
          "short_title": "코카콜라 오리지널 무라벨 370ml×24", // 짧은 이름(alt·aria-label)
          "price": 16990,                       // 판매가(원) — 숫자만
          "origin": 28600,                      // 정가(원) — price 이하이면 취소선 숨김
          "discount": 40,                       // 할인율(%) — 0이면 할인 뱃지 숨김
          "unit": "개당 708원",                  // 단가 문구
          "qty": "총 370ml × 24개",              // 용량·수량 문구(선택)
          "badge": "로켓배송",                    // 배송 뱃지(선택)
          "tag": "음료",                         // 카테고리 태그(검색 대상)
          "link": "https://link.coupang.com/a/…", // ★ 카드 전체 클릭 이동 링크 (쿠팡 파트너스 단축 링크)
          "product_url": "https://www.coupang.com/vp/products/…", // 원상품 URL(참고용)
          "image": "images/2026-12-22-08/1_cola_640.jpg", // index.html 기준 상대 경로
          "core": true                          // 커뮤니티 핵심 3건 여부(선택, 표시에는 미사용)
        }
      ]
    }
  ]
}
```

### 표시 규칙
- 카드 전체가 `<a href="{link}" target="_blank" rel="noopener noreferrer sponsored">` → 이미지·제목·가격·버튼 어디를 눌러도 이동.
- 할인 뱃지: `discount > 0` 일 때만 `65%↓` 형태로 표시. 정가 취소선: `origin > price` 일 때만 표시.
- 검색: 상품명·짧은 이름·태그·배송 뱃지·단가·key 에서 부분 일치(공백 무시).
- 회차 필터: `전체` / `최신 08시`(= 최신 회차) / `이전`(= 최신을 제외한 나머지 회차).
- 쿠팡 파트너스 고지문은 헤더 직하단과 푸터에 항상 노출(단일 카드 페이지에서도 대가성 표시 요건 충족).
