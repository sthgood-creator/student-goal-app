// 로그인 페이지
import auth from '../auth.js';

export function renderLoginPage() {
  return `
    <div class="page">
      <div class="card">
        <div class="card-header">
          <h1 class="card-title">로그인</h1>
          <p class="card-subtitle">학생 목표 설정 앱</p>
        </div>

        <div class="alert alert-info">
          <span class="alert-icon">ℹ️</span>
          <div>
            <strong>처음 사용하시나요?</strong><br>
            첫 로그인 시 Google 계정 인증이 필요합니다. 
            한 번 인증하시면 <strong>다음부터는 이 화면에서 바로 로그인</strong>할 수 있습니다.
          </div>
        </div>

        <form id="loginForm">
          <div class="form-group">
            <label class="form-label">소속</label>
            <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 0.5rem;">
              <input 
                type="text" 
                id="year" 
                class="form-input" 
                placeholder="학년도 (예: 2026)"
                maxlength="4"
                required
                autofocus
              >
              <input 
                type="text" 
                id="grade" 
                class="form-input" 
                placeholder="학년"
                maxlength="1"
                required
              >
              <input 
                type="text" 
                id="classNum" 
                class="form-input" 
                placeholder="반"
                maxlength="2"
                required
              >
              <input 
                type="text" 
                id="studentNum" 
                class="form-input" 
                placeholder="번호"
                maxlength="2"
                required
              >
            </div>
          </div>

          <div class="form-group">
            <label for="password" class="form-label">암호</label>
            <input 
              type="password" 
              id="password" 
              class="form-input" 
              placeholder="암호 입력"
              required
            >
          </div>

          <div id="errorMessage" class="hidden"></div>

          <button type="submit" class="btn btn-primary btn-block">로그인</button>
          
          <p class="text-center mt-md">
            아직 등록하지 않으셨나요? <a href="#register" class="link">학생 등록</a>
          </p>
        </form>
      </div>
    </div>
  `;
}

export function initLoginPage() {
  const form = document.getElementById('loginForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 에러 메시지 초기화
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.classList.add('hidden');

    // 입력값 가져오기
    const year = document.getElementById('year').value.trim();
    const grade = document.getElementById('grade').value.trim();
    const classNum = document.getElementById('classNum').value.trim().padStart(2, '0');
    const studentNum = document.getElementById('studentNum').value.trim().padStart(2, '0');
    const studentId = `${year}-${grade}-${classNum}-${studentNum}`;

    const password = document.getElementById('password').value;

    // 로그인 처리
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '로그인 중...';

    try {
      const user = await auth.login(studentId, password);

      // 로그인 성공 - 목표 설정 페이지로 이동
      window.location.hash = '#goal-setting';

    } catch (error) {
      showError(error.message || '로그인 중 오류가 발생했습니다.');
      submitBtn.disabled = false;
      submitBtn.textContent = '로그인';
    }
  });

  function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.className = 'alert alert-error';
    errorDiv.innerHTML = `<span class="alert-icon">❌</span><div>${message}</div>`;
    errorDiv.classList.remove('hidden');
  }
}
