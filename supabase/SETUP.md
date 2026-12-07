# DIRECT INKJET — 무료 기반 설치
1. CIJ KOREA 소유 계정으로 https://supabase.com/dashboard 에서 Free 프로젝트 생성. 한국 리전이 제공되면 선택.
2. SQL Editor에서 migrations/001_foundation.sql, 002_quote_engine.sql 순서대로 실행.
3. Auth에서 이메일 인증을 설정하고 최초 직원 계정을 생성한 뒤 SQL Editor에서 해당 auth.users UUID를 public.staff에 등록. 일반 사용자가 staff를 변경할 수 없어야 함.
4. 프로젝트 URL과 publishable key만 프론트엔드에 연결. service_role, DB 비밀번호, 메일 API 키는 공개 저장소에 절대 저장하지 않음.
5. 상품/장비/옵션은 관리자 검증 후 active=true. 실제 단가는 private_prices에만 입력. 승인된 거래처는 approved_contacts에 등록.
6. 고객 구성 데이터는 equipment_id, configuration.qty, configuration.option_ids 등으로 저장. calculate_quote는 직원 전용이며 공급가 합계를 반환. VAT, 할인, 설치비, 마진 검증 및 PDF/메일은 후속 구현.
7. 실제 회원 인증, 관리자 UI, 업로드, 견적 API 연결 및 권한 테스트 완료 전 공개 주문/결제 금지.
8. 무료 플랜은 휴면 중지 및 자동 백업 부재가 있으므로 정기 수동 백업 필요.
현재 SQL은 저장소에 등록된 초기 설계이며 실제 프로젝트에 적용하거나 실행 검증하지 않았음. 이메일 발송은 발신 도메인 검증 후 연결. 비회원 문의는 기존 mailto로 유지하고 담당자가 확인 후 승인된 계정으로 전환.
