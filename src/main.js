// 앱 메인 진입점
import CONFIG from './config.js';
import sheetsAPI from './sheets.js';
import auth from './auth.js';
import { renderLoginPage, initLoginPage } from './pages/login.js';
import { renderRegisterPage, initRegisterPage } from './pages/register.js';
import { renderGoalSettingPage, initGoalSettingPage } from './pages/goal-setting.js';
import { renderPraisePage, initPraisePage } from './pages/praise.js';

// 앱 초기화
async function initApp() {
    console.log('앱 초기화 중...');

    try {
        // API 키 확인
        if (CONFIG.API_KEY === 'YOUR_API_KEY_HERE' || CONFIG.SPREADSHEET_ID === 'YOUR_SPREADSHEET_ID_HERE') {
            console.warn('API 키 또는 스프레드시트 ID가 설정되지 않았습니다.');
            showSetupRequired();
            return;
        }

        // Google Sheets API 초기화
        await sheetsAPI.initAPI();
        console.log('API 초기화 완료');

        // 라우터 설정
        setupRouter();

        // 초기 페이지 로드
        handleRoute();

    } catch (error) {
        console.error('앱 초기화 실패:', error);
        showSetupRequired();
    }
}

// 설정 필요 안내 표시
function showSetupRequired() {
    const app = document.getElementById('app');
    setupRouter(); // 라우터는 설정
    handleRoute(); // 페이지는 표시

    // 상단에 설정 안내 배너 추가
    const banner = document.createElement('div');
    banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
    color: white;
    padding: 1rem;
    text-align: center;
    font-weight: 500;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    z-index: 1000;
  `;
    banner.innerHTML = `
    ⚠️ Google API 키가 설정되지 않았습니다. src/config.js 파일을 수정해주세요.
    <a href="README.md" style="color: white; text-decoration: underline; margin-left: 0.5rem;">설정 가이드 보기</a>
  `;
    document.body.insertBefore(banner, document.body.firstChild);
    document.getElementById('app').style.paddingTop = '60px';
}

// 라우터 설정
function setupRouter() {
    // hash 변경 이벤트
    window.addEventListener('hashchange', handleRoute);
}

// 라우트 처리
async function handleRoute() {
    const hash = window.location.hash.slice(1) || 'login'; // 기본은 login
    const app = document.getElementById('app');

    // 인증이 필요한 페이지
    const protectedRoutes = ['goal-setting', 'praise'];

    // 인증 확인
    if (protectedRoutes.includes(hash) && !auth.isAuthenticated()) {
        // 로그인되지 않았으면 로그인 페이지로
        window.location.hash = '#login';
        return;
    }

    // 이미 로그인한 상태에서 로그인/등록 페이지 접근 시 목표 설정 페이지로
    if ((hash === 'login' || hash === 'register') && auth.isAuthenticated()) {
        window.location.hash = '#goal-setting';
        return;
    }

    // 페이지 렌더링
    switch (hash) {
        case 'login':
            app.innerHTML = renderLoginPage();
            initLoginPage();
            break;

        case 'register':
            app.innerHTML = renderRegisterPage();
            initRegisterPage();
            break;

        case 'goal-setting':
            app.innerHTML = renderGoalSettingPage();
            await initGoalSettingPage();
            break;

        case 'praise':
            app.innerHTML = renderPraisePage();
            await initPraisePage();
            break;

        default:
            window.location.hash = '#login';
    }
}

// 에러 표시
function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `
    <div class="page">
      <div class="card">
        <div class="alert alert-error">
          <span class="alert-icon">❌</span>
          <div>
            <strong>오류 발생</strong><br>
            ${message}
          </div>
        </div>
      </div>
    </div>
  `;
}

// gapi 로드 완료 후 앱 초기화
window.addEventListener('load', () => {
    // gapi가 로드될 때까지 대기
    const checkGapi = setInterval(() => {
        if (typeof gapi !== 'undefined') {
            clearInterval(checkGapi);
            initApp();
        }
    }, 100);

    // 10초 후에도 로드되지 않으면 에러
    setTimeout(() => {
        if (typeof gapi === 'undefined') {
            clearInterval(checkGapi);
            showError('Google API를 로드할 수 없습니다. 인터넷 연결을 확인해주세요.');
        }
    }, 10000);
});
