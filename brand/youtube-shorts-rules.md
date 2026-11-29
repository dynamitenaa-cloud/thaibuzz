# YouTube Shorts 규칙 (@thai.buzz00)

기록: `youtube-shorts-log.json` (slug, id, date)

- **하루 최대 2개.** 날짜는 YouTube Studio에 찍히는 게시일(태국 시간, Asia/Bangkok) 기준으로 센다.
  - 밤 12시(태국) 넘어서 올린 것은 다음 날 몫이다. 올리기 전에 Studio → 콘텐츠 → Shorts 에서 같은 날짜가 몇 개인지 먼저 센다.
  - 로그의 `date` 도 태국 날짜로 적는다.
- 같은 영상(같은 slug) 두 번 올리지 않는다. 로그에 있는 slug 는 건너뛴다.
- 잘 되는 주제: Ch7HD 태국 배우의 거취 소식(복귀·재계약·채널 잔류) + 실사진 + 제목 맨 앞에 배우 이름.
- 설명 첫 줄: 사이트 글 링크 + utm (`?utm_source=youtube&utm_medium=shorts&utm_campaign=<slug 또는 주제>`). 쇼츠 설명 링크는 눌리지 않으므로 마지막 장면의 큰 주소(thaibuzz.net)가 주 유입 경로다.
- 다른 언론사 로고가 보이는 사진은 쓰지 않는다 (렌더러 `scripts/lib/video.mjs` 가 자동 검사·잘라냄. 그래도 올리기 전 미리보기로 확인).
