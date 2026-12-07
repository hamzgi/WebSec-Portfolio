# WebSec Portfolio

웹 보안과 클라우드 네이티브 역량을 소개하는 개인 포트폴리오입니다. 바다를 모티프로 한 인터랙티브 3D 고래와, 프로젝트·기술 스택·활동 타임라인·연락처로 구성합니다.

## 현재 구성

- Next.js 16 / React 19
- TypeScript와 MongoDB / Mongoose 기반 콘텐츠 모델 및 서버 전용 연결
- Auth.js GitHub OAuth 기반 관리자 로그인 및 GitHub 계정 ID 제한
- 관리자 전용 자기소개·연락처·기술 스택·자격증·활동 이력 관리
- 공개 GitHub 저장소 가져오기, 프로젝트 편집과 공개 상세 페이지
- Three.js + React Three Fiber 기반 3D 고래 히어로
- 반응형 공개 포트폴리오 랜딩 페이지

공개 첫 화면은 MongoDB에 저장된 공개 콘텐츠를 표시합니다. 공개할 내용이 없거나 DB 연결이 실패하면 안내 문구를 표시합니다.

## 운영 시 확인할 점

- 관리자 저장·삭제 요청은 서버에서 관리자 권한과 입력값을 다시 확인합니다. 공개 화면에는 공개 상태의 콘텐츠만 전달합니다.
- 프레이밍 차단, MIME 스니핑 방지, Referrer 및 브라우저 권한 제한 헤더를 적용했습니다. CSP는 프레이밍·기본 URL·객체·폼 대상만 제한하는 부분 정책으로, 스크립트까지 제한하는 엄격한 CSP는 아닙니다.
- Atlas가 전체 IP를 허용한다면 인터넷의 모든 주소에서 접속을 시도할 수 있으므로, DB 사용자에게 이 앱의 데이터베이스에 필요한 권한만 부여하고 네트워크 허용 범위를 운영 환경에 맞게 관리하세요. `atlasAdmin`은 일반 앱 계정에 필요한 범위보다 넓습니다.
- 로그인 및 공개 API에 별도의 애플리케이션 요청 횟수 제한은 아직 구현하지 않았습니다. 운영 환경의 접근 제어와 모니터링을 검토하세요.

## 로컬 실행

Node.js 24가 필요합니다. 수업 환경과 배포 환경에서도 같은 메이저 버전을 사용합니다.

```powershell
npm.cmd install
npm.cmd run dev
```

터미널에 출력되는 localhost 주소를 브라우저에서 엽니다.

## 데이터베이스 설정

데이터베이스를 사용하지 않고도 현재 공개 화면을 실행하고 빌드할 수 있습니다. MongoDB 연결을 시험하려면:

1. MongoDB Atlas 데이터베이스 또는 로컬 MongoDB 서버를 준비합니다.
2. `.env.example`을 `.env.local`로 복사하고 `MONGODB_URI`에 연결 문자열을 입력합니다. 예: 로컬 MongoDB는 `mongodb://127.0.0.1:27017/websec_portfolio`.
3. `npm.cmd run db:check`로 연결과 ping을 확인합니다. 이 명령은 콘텐츠를 쓰지 않습니다.

`.env.local`과 실제 연결 문자열은 Git에 올리지 않습니다. Atlas의 네트워크 접근 설정 및 데이터베이스 사용자 권한도 확인하세요. 나중에 Vercel에서 데이터베이스를 사용할 때는 Vercel 프로젝트의 서버 전용 환경 변수에도 `MONGODB_URI`를 설정해야 합니다. 문자열에 `$`가 포함된다면 Next.js 환경 변수 확장 규칙에 맞게 `\$`로 이스케이프하세요.

## 관리자 GitHub 로그인 설정

1. GitHub에서 **Settings → Developer settings → OAuth Apps → New OAuth App**을 선택합니다.
2. 로컬 개발용 앱의 Homepage URL은 `http://localhost:3000`, Authorization callback URL은 `http://localhost:3000/api/auth/callback/github`으로 설정합니다. 실제 개발 서버가 다른 포트를 사용한다면 주소를 맞춰야 합니다.
3. 앱을 등록하고 Client ID와 새로 생성한 Client Secret을 `.env.local`에 추가합니다. 기존 `MONGODB_URI`는 유지합니다.

   ```env
   AUTH_GITHUB_ID=여기에_Client_ID
   AUTH_GITHUB_SECRET=여기에_Client_Secret
   AUTH_SECRET=충분히_긴_무작위_문자열
   ADMIN_GITHUB_ID=관리자의_숫자_GitHub_ID
   ```

   `AUTH_SECRET`은 32바이트 이상의 무작위 값으로 생성합니다. `ADMIN_GITHUB_ID`는 사용자 이름이 아니라 변하지 않는 숫자 ID입니다. `gh api users/사용자이름 --jq .id`로 확인할 수 있습니다. 설정값을 바꾼 뒤 개발 서버를 재시작하고 `http://localhost:3000/admin`에서 로그인합니다. 설정 누락이나 ID 불일치 시 접근은 거부됩니다.
4. 배포 환경에는 실제 배포 주소에 맞는 OAuth 앱과 서버 전용 환경 변수를 별도로 설정합니다. 프로덕션 예시 콜백은 `https://web-sec-portfolio.vercel.app/api/auth/callback/github`입니다. Vercel에서 사용할 `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `ADMIN_GITHUB_ID`를 지정한 후 재배포하세요. MongoDB를 사용하는 기능을 배포할 때는 `MONGODB_URI`와 Atlas 네트워크 접근도 별도로 설정해야 합니다.

Client Secret, AUTH_SECRET 및 데이터베이스 주소는 공유하거나 저장소에 커밋하지 않습니다. 관리자 인증은 GitHub에서 검증한 고유 ID를 서버에서 확인하며, 콘텐츠 변경 기능을 추가할 때에도 각 변경 요청에서 다시 권한을 확인해야 합니다.

## 콘텐츠 관리

`/admin`에서 자기소개와 연락처를 저장하고, 기술 스택·자격증·활동 이력·프로젝트를 추가·수정·삭제할 수 있습니다. 각 항목의 공개 상태와 표시 순서를 지정할 수 있습니다. 저장 실패 시 입력값은 화면에 유지됩니다. 공개 상태 항목은 첫 화면에 반영되고, 공개 프로젝트는 `/projects/페이지주소`에서도 볼 수 있습니다.

자기소개와 연락처는 하나의 공개 상태를 공유합니다. 기본값은 임시저장이며, 이전에 저장된 프로필에 공개 상태가 없다면 비공개로 취급합니다. 공개를 선택하기 전에 이메일과 링크를 포함한 모든 내용을 확인하세요.

관리자 화면의 **GitHub 저장소에서 가져오기**에서 공개 저장소를 선택하면 프로젝트가 임시저장됩니다. 재동기화는 GitHub 메타데이터만 갱신하고 직접 작성한 이름·설명·기술·공개 상태를 덮어쓰지 않습니다. 기본 계정은 `hamzgi`이며 `GITHUB_USERNAME` 환경 변수로 변경할 수 있습니다. 인증 없는 GitHub API의 호출 제한에 도달하면 나중에 다시 시도하거나 선택적으로 서버 전용 `GITHUB_READ_TOKEN`을 설정하세요. 이 기능은 공개 저장소만 조회합니다.

프로젝트 편집에서 JPG·PNG·정지 WebP 파일(최대 3MB, 1,600만 픽셀)을 썸네일로 선택하거나 기존처럼 이미지 주소를 입력할 수 있습니다. 파일은 자동으로 크기가 조절되고 WebP로 변환되어 MongoDB에 저장됩니다. 업로드한 파일이 이미지 주소보다 우선하며, 썸네일 삭제를 선택한 후 저장하면 파일만 제거됩니다. 임시저장 프로젝트의 업로드 이미지는 관리자만 확인할 수 있습니다.

프로젝트의 상세 설명은 Markdown으로 작성할 수 있으며, 관리자 화면에서 저장 전 미리 볼 수 있습니다. 제목, 목록, 링크, 이미지, 표, 코드 블록 등을 지원합니다. 보안을 위해 HTML 태그는 렌더링하지 않습니다.

관리자 화면의 **활동 사진**에서 사진 설명과 파일을 입력해 별도로 추가하고, 파일을 다시 선택해 교체하거나 항목을 삭제할 수 있습니다. 공개 상태와 표시 순서를 정하면 여정 섹션에 공개된 사진만 스택 슬라이드로 표시됩니다. 사진은 JPG·PNG·정지 WebP, 최대 3MB와 1,600만 픽셀까지 지원합니다.

관리 기능은 실행 환경에서 데이터베이스 연결이 필요합니다. Vercel Production의 `MONGODB_URI`와 Atlas 네트워크 접근을 별도로 설정해야 배포된 관리자 화면에서 사용할 수 있습니다. 환경 변수 값과 실제 연결 주소는 로그나 저장소에 올리지 않습니다.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

콘텐츠 모델과 공개 범위의 세부 사항은 [데이터 모델 문서](docs/data-model.md)를 참고하세요.
