# 42Stat-Lambda

> 이 저장소는 [42Statistics/42Stat-Lambda](https://github.com/42Statistics/42Stat-Lambda)의 포크입니다.
> 42경산(캠퍼스 69)의 데이터를 수집하도록 수정했으며, 원본 내용은 아래에 그대로 두었습니다.

## 42경산 포크 변경점

- 수집 대상 캠퍼스 ID를 `69`, 코알리숑 ID를 `454~457`로 변경
- `CoalitionUpdator`, `LevelUpdator`, `PromoUpdator` 추가
- `LocationUpdator`를 맨 뒤로 이동 (과거 이력이 방대해 앞쪽에 두면 호출 예산을 다 써버림)
- API 클라이언트 시크릿을 `API_CLIENT_SECRET` 환경변수로 받을 수 있도록 변경 (없으면 기존대로 AWS에서 조회)
- `runLocal.ts` 추가: AWS Lambda 없이 한 번 실행하는 진입점
- `Dockerfile` 추가: supercronic으로 `runLocal`을 주기 실행 (기본 15분 간격, 42 API rate limit 고려)

---
