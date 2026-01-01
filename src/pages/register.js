// 학생 등록 페이지
import auth from '../auth.js';

export function renderRegisterPage() {
  return `
    <div class="page">
      <div class="card">
        <div class="card-header">
          <h1 class="card-title">학생 등록</h1>
          <p class="card-subtitle">학생 목표 설정 앱에 오신 것을 환영합니다</p>
        </div>

        <div class="alert alert-info">
          <span class="alert-icon">ℹ️</span>
          <div>
            <strong>Google 계정 로그인 안내</strong><br>
            이 앱은 Google Sheets를 사용하여 데이터를 저장합니다. 
            등록 후 <strong>한 번만 Google 계정으로 로그인</strong>하시면 
            이후에는 학번과 암호로 바로 사용할 수 있습니다.
          </div>
        </div>

        <div class="alert alert-warning">
          <span class="alert-icon">⚠️</span>
          <div>
            <strong>중요 안내</strong><br>
            교사가 스프레드시트를 통해 모든 학생의 암호를 볼 수 있습니다. 개인정보가 포함된 암호는 사용하지 마세요.
          </div>
        </div>

        <form id="registerForm">
          <div class="form-group">
            <label class="form-label">소속</label>
            <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 0.5rem;">
              <input 
                type="text" 
                id="year" 
                class="form-input" 
                placeholder="학년도 (예: 2026)"
                maxlength="4"
                pattern="\\d{4}"
                required
              >
              <input 
                type="text" 
                id="grade" 
                class="form-input" 
                placeholder="학년"
                maxlength="1"
                pattern="\\d{1}"
                required
              >
              <input 
                type="text" 
                id="classNum" 
                class="form-input" 
                placeholder="반"
                maxlength="2"
                pattern="\\d{2}"
                required
              >
              <input 
                type="text" 
                id="studentNum" 
                class="form-input" 
                placeholder="번호"
                maxlength="2"
                pattern="\\d{2}"
                required
              >
            </div>
            <p class="form-hint">학년도(4자리) - 학년(1자리) - 반(2자리) - 번호(2자리)</p>
          </div>

          <div class="form-group">
            <label for="name" class="form-label">이름</label>
            <input 
              type="text" 
              id="name" 
              class="form-input" 
              placeholder="홍길동"
              required
            >
          </div>

          <div class="form-group">
            <label for="email" class="form-label">이메일</label>
            <input 
              type="email" 
              id="email" 
              class="form-input" 
              placeholder="student@example.com"
              required
            >
          </div>

          <div class="form-group">
            <label for="phone" class="form-label">전화번호</label>
            <input 
              type="tel" 
              id="phone" 
              class="form-input" 
              placeholder="010-1234-5678"
              pattern="\\d{3}-\\d{4}-\\d{4}"
              required
            >
            <p class="form-hint">형식: 010-1234-5678</p>
          </div>

          <div class="form-group">
            <label for="password" class="form-label">암호</label>
            <input 
              type="password" 
              id="password" 
              class="form-input" 
              placeholder="암호 입력"
              minlength="4"
              required
            >
          </div>

          <div class="form-group">
            <label for="passwordConfirm" class="form-label">암호 재확인</label>
            <input 
              type="password" 
              id="passwordConfirm" 
              class="form-input" 
              placeholder="암호 재입력"
              minlength="4"
              required
            >
          </div>

          <div class="form-group">
            <div class="form-checkbox">
              <input type="checkbox" id="privacyAgree" required>
              <label for="privacyAgree">이 앱에서 학생의 개인 정보를 활용하는 것에 동의합니다</label>
            </div>
          </div>

          <div id="errorMessage" class="hidden"></div>
          <div id="successMessage" class="hidden"></div>

          <button type="submit" class="btn btn-primary btn-block">등록하기</button>
          
          <p class="text-center mt-md">
            이미 등록하셨나요? <a href="#login" class="link">로그인</a>
          </p>
        </form>
      </div>
    </div>
  `;
}

export function initRegisterPage() {
  const form = document.getElementById('registerForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 에러/성공 메시지 초기화
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    errorDiv.classList.add('hidden');
    successDiv.classList.add('hidden');

    // 입력값 가져오기
    const year = document.getElementById('year').value.trim();
    const grade = document.getElementById('grade').value.trim();
    const classNum = document.getElementById('classNum').value.trim().padStart(2, '0');
    const studentNum = document.getElementById('studentNum').value.trim().padStart(2, '0');
    const studentId = `${year}-${grade}-${classNum}-${studentNum}`;

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;
    const privacyAgree = document.getElementById('privacyAgree').checked;

    // 유효성 검증
    if (year.length !== 4 || !/^\d{4}$/.test(year)) {
      showError('학년도는 4자리 숫자여야 합니다. (예: 2026)');
      return;
    }

    if (grade.length !== 1 || !/^\d{1}$/.test(grade)) {
      showError('학년은 1자리 숫자여야 합니다. (예: 1)');
      return;
    }

    if (!/^\d{1,2}$/.test(document.getElementById('classNum').value.trim())) {
      showError('반은 1~2자리 숫자여야 합니다. (예: 1 또는 01)');
      return;
    }

    if (!/^\d{1,2}$/.test(document.getElementById('studentNum').value.trim())) {
      showError('번호는 1~2자리 숫자여야 합니다. (예: 1 또는 01)');
      return;
    }

    const phonePattern = /^\d{3}-\d{4}-\d{4}$/;
    if (!phonePattern.test(phone)) {
      showError('전화번호 형식이 올바르지 않습니다. (예: 010-1234-5678)');
      return;
    }

    if (password !== passwordConfirm) {
      showError('암호가 일치하지 않습니다.');
      return;
    }

    if (!privacyAgree) {
      showError('개인정보보호 정책에 동의해주세요.');
      return;
    }

    // 등록 처리
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '등록 중...';

    try {
      await auth.register({
        소속: studentId,
        이름: name,
        이메일: email,
        전화번호: phone,
        암호: password
      });

      showSuccess('등록이 완료되었습니다! 로그인 페이지로 이동합니다...');

      // 2초 후 로그인 페이지로 이동
      setTimeout(() => {
        window.location.hash = '#login';
      }, 2000);

    } catch (error) {
      showError(error.message || '등록 중 오류가 발생했습니다.');
      submitBtn.disabled = false;
      submitBtn.textContent = '등록하기';
    }
  });

  function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.className = 'alert alert-error';
    errorDiv.innerHTML = `<span class="alert-icon">❌</span><div>${message}</div>`;
    errorDiv.classList.remove('hidden');
  }

  function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    successDiv.className = 'alert alert-success';
    successDiv.innerHTML = `<span class="alert-icon">✅</span><div>${message}</div>`;
    successDiv.classList.remove('hidden');
  }
}
