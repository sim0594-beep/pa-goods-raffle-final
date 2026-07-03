# PA센터 굿즈 체험 추첨 시스템 - No NPM 버전

이 버전은 Vercel 배포 시 `npm install` 오류를 피하기 위해 npm 패키지를 사용하지 않습니다.

## 페이지
- `/` 체험자 후기 입력
- `/admin` 마스터 관리자
- `/draw` 추첨 담당자

## Vercel 환경변수
필수:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD`

선택:
- `MASTER_PASSWORD` : 없으면 ADMIN_PASSWORD 사용
- `DRAW_PASSWORD` : 없으면 ADMIN_PASSWORD 사용

## Vercel 설정
- Framework Preset: Other
- Install Command: 비워두기
- Build Command: 비워두기
- Output Directory: 비워두기

## Supabase SQL
기본 테이블(events, reviews, winners)을 먼저 생성하고, 경품 수량 수정 기능을 위해 `app_settings.sql`도 1회 실행합니다.
