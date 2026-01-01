// 앱 메인 진입점
import auth from './auth.js';
import { renderLoginPage, initLoginPage } from './pages/login.js';
import { renderRegisterPage, initRegisterPage } from './pages/register.js';
import { renderGoalSettingPage, initGoalSettingPage } from './pages/goal-setting.js';
import { renderPraisePage, initPraisePage } from './pages/praise.js';

// 앱 초기화
function initApp() {
    console.log('✅ 앱 초기화 완료');

    // 라우터 설정
    setupRouter();

    // 초기 페이지 로드
    handleRoute();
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
    if (protectedRoutes.includes(hash) && !auth.isLoggedIn()) {
        // 로그인되지 않았으면 로그인 페이지로
        window.location.hash = '#login';
        return;
    }

    // 이미 로그인한 상태에서 로그인/등록 페이지 접근 시 목표 설정 페이지로
    if ((hash === 'login' || hash === 'register') && auth.isLoggedIn()) {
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

// 앱 시작
window.addEventListener('load', initApp);
