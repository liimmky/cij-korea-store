# CIJ KOREA STORE

CIJ KOREA의 산업용 잉크젯 프린터 소모품 B2B 쇼핑몰 데모입니다. 서버 없이 실행되는 HTML, CSS, JavaScript 사이트이며, 데이터는 브라우저 localStorage에 저장됩니다.

## 실행 방법
```bash
python3 -m http.server 8731
```
브라우저에서 http://localhost:8731 을 엽니다. `index.html`을 더블클릭해서 바로 열어도 대부분 동작합니다.

## 테스트 계정 (예시 데이터)
| 구분 | 이메일 | 비밀번호 |
|---|---|---|
| 고객 | demo@example.com | demo1234 |
| 고객 2 | buyer@example.com | buyer1234 |
| 관리자 | admin@example.com | admin1234 |

데이터 초기화: 관리자 → 대시보드 하단의 **데모 데이터 초기화** 버튼을 누릅니다.

## 파일 구성
- `index.html`: 페이지 틀
- `css/style.css`: 화이트와 네이비 디자인, PC·모바일 반응형 스타일
- `js/data.js`: 기술방식, 분류, 제조사·장비 모델, 예시 상품 32종 (**상품을 수정하려면 이 파일을 고칩니다**)
- `js/app.js`: 라우팅, 장바구니, 주문, 견적, 회원, 관리자, 1:1 문의 화면
- `api/inquiry.js`: 1:1 문의 메일 발송 서버 함수 (Resend)
- `api/checkout.js`, `api/checkout-status.js`, `api/_stripe.js`: Stripe 테스트 결제 서버 함수

## 1:1 문의 메일 (Resend)
사이트의 "문의하기"로 접수된 내용은 `api/inquiry.js`(Vercel 서버리스 함수)가 [Resend](https://resend.com)로 보냅니다.
- **담당자 알림 메일:** 담당자에게 문의 내용을 보냅니다. 이 메일에 답장하면 고객에게 바로 회신됩니다.
- **고객 접수 안내 메일:** 고객이 "접수 완료 안내 메일 받기"를 체크한 경우에만 보냅니다.

API 키는 서버(Vercel)에만 두고, 브라우저 코드에는 넣지 않습니다.

### 설정 순서
1. **Resend 가입과 API 키 발급:** https://resend.com 에 가입하고 API Keys에서 키를 만듭니다. 권한은 Sending access면 충분합니다.
2. **도메인 인증:** Resend → Domains에서 회사 도메인을 추가하고, 안내된 DNS 레코드(SPF, DKIM)를 도메인 관리 화면에 등록합니다.
   - 인증 전에는 `onboarding@resend.dev`로만 보낼 수 있고, 받는 사람도 **Resend 가입 이메일 본인**으로 제한됩니다.
   - 그래서 인증 전에는 고객 안내 메일이 발송되지 않습니다. 이때도 접수 자체는 정상 처리됩니다.
3. **Vercel 배포:** https://vercel.com 에서 Add New → Project를 누르고 이 GitHub 저장소를 Import합니다. 프레임워크는 Other로 두고 그대로 Deploy하면 됩니다.
4. **환경 변수 등록:** Vercel → Settings → Environment Variables에 아래 값을 등록한 뒤 Redeploy합니다. 형식은 `.env.example`를 참고하세요.

| 이름 | 필수 | 설명 |
|---|---|---|
| `RESEND_API_KEY` | ✅ | Resend API 키 (`re_...`) |
| `COMPLAINT_TO` | ✅ | 문의를 받을 이메일. 쉼표로 여러 개 입력 가능. `COMPLIAINT_TO` 철자도 인식합니다 |
| `COMPLAINT_FROM` | | 메일을 보내는(응답하는) 주소. 예: `no-reply@회사도메인.com`. 보낸 사람 이름은 "DIRECT INKJET"으로 표시됩니다. 비워두면 `no-reply@direct-inkjet.com`을 사용합니다 |

로컬에서 `python3 -m http.server`로 열면 `/api/inquiry`가 없어서 문의 접수 시 오류 안내가 나옵니다. 메일 발송은 Vercel에 배포한 주소에서 테스트하세요.

## 카드 결제 (Stripe 테스트 모드)
주문서에서 "신용카드 (Stripe 테스트 결제)"를 고르면 Stripe 결제 페이지로 이동하고, 결제 후 사이트로 돌아와 주문이 완료됩니다.
- `api/checkout.js`: 결제창(Checkout Session)을 만듭니다. 가격은 브라우저가 보낸 값이 아니라 서버의 `js/data.js`에서 다시 계산합니다. 금액은 공급가에 부가세 10%를 더한 값입니다.
- `api/checkout-status.js`: 결제가 실제로 됐는지 Stripe에 직접 확인합니다.
- **안전장치:** 테스트 키(`sk_test_`)만 허용합니다. 실결제 키(`sk_live_`)를 넣으면 결제창이 열리지 않습니다.

### 설정 순서
1. **Stripe 가입:** https://dashboard.stripe.com 에 가입합니다. 회사 정보나 계좌 등록 없이도 테스트 모드를 쓸 수 있습니다.
2. **테스트 키 복사:** 오른쪽 위가 **Test mode(테스트 모드)**인지 확인하고, Developers → API keys에서 **Secret key**(`sk_test_...`)를 복사합니다.
3. **Vercel에 등록:** Vercel → Settings → Environment Variables에 `STRIPE_SECRET_KEY`로 등록합니다. 환경은 **Production**을 체크하고, 등록 후 **Redeploy**합니다.
4. **테스트 결제:** 사이트에서 상품을 담고 신용카드로 결제합니다. 카드번호 `4242 4242 4242 4242`, 만료일은 미래 날짜, CVC는 아무 숫자 3자리를 입력합니다.
5. **결과 확인:** Stripe 대시보드 → Payments(테스트 모드)에서 결제 내역을 확인합니다.

| 이름 | 필수 | 설명 |
|---|---|---|
| `STRIPE_SECRET_KEY` | ✅ | Stripe 테스트 비밀 키 (`sk_test_...`) |
| `SITE_URL` | | 결제 후 돌아올 사이트 주소. 비우면 접속한 주소를 그대로 사용합니다 |

**참고:** 주문 내역은 지금처럼 브라우저에만 저장됩니다. 실제 운영에서는 Stripe 웹훅(`checkout.session.completed`)으로 서버 DB에 주문을 저장해야 합니다.

## 실제 운영 전에 바꿔야 할 것
- **결제**: 지금은 결제 흉내만 냅니다. 토스페이먼츠, KG이니시스 같은 PG사를 연동해야 합니다.
- **회원·주문 데이터**: 지금은 브라우저에만 저장됩니다. 서버와 DB로 옮기고, 비밀번호는 bcrypt 등으로 서버에서 해시해야 합니다.
- **푸터 회사 정보**: 대표자, 사업자등록번호, 주소, 고객센터 번호, 입금 계좌가 모두 자리표시 값입니다.
- **상품 정보**: 상품 이미지는 자동으로 그린 SVG 일러스트입니다. 상품명, 품번, 가격, 호환 장비도 모두 예시 값입니다.
