// 칭찬 기록 페이지
import auth from '../auth.js';
import sheetsAPI from '../sheets.js';
import CONFIG from '../config.js';

export function renderPraisePage() {
  const user = auth.getCurrentUser();

  return `
    <div class="page">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">칭찬 한마디 💙</h2>
          <p class="card-subtitle">친구에게 따뜻한 칭찬을 전해보세요</p>
        </div>

        <form id="praiseForm">
          <div class="form-group">
            <label for="targetStudent" class="form-label">칭찬할 학생</label>
            <input 
              type="text" 
              id="targetStudentSearch" 
              class="form-input" 
              placeholder="이름 또는 소속 검색"
              autocomplete="off"
            >
            <div id="studentSuggestions" class="hidden" style="
              position: relative;
              background: white;
              border: 2px solid var(--bg-tertiary);
              border-radius: var(--radius-md);
              margin-top: var(--spacing-xs);
              max-height: 200px;
              overflow-y: auto;
            "></div>
            <input type="hidden" id="targetStudentId">
            <input type="hidden" id="targetStudentName">
            <p class="form-hint" id="selectedStudentHint"></p>
          </div>

          <div class="form-group">
            <label for="praiseContent" class="form-label">칭찬 한마디</label>
            <textarea 
              id="praiseContent" 
              class="form-textarea" 
              placeholder="친구에게 전하고 싶은 칭찬을 작성해주세요"
              required
            ></textarea>
          </div>

          <div id="praiseErrorMessage" class="hidden"></div>

          <button type="submit" class="btn btn-primary btn-block">칭찬 기록하기</button>
        </form>
      </div>
    </div>
  `;
}

export async function initPraisePage() {
  const user = auth.getCurrentUser();
  let allStudents = [];

  // 모든 학생 목록 불러오기
  try {
    allStudents = await sheetsAPI.getAllStudents();

  } catch (error) {
    console.error('학생 목록 불러오기 실패:', error);
  }

  // 검색 입력 이벤트
  const searchInput = document.getElementById('targetStudentSearch');
  const suggestionsDiv = document.getElementById('studentSuggestions');

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();

    if (!query) {
      suggestionsDiv.classList.add('hidden');
      return;
    }

    // 검색 필터링
    const filtered = allStudents.filter(s =>
      s.소속.toLowerCase().includes(query) ||
      s.이름.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      suggestionsDiv.innerHTML = `
        <div style="padding: var(--spacing-sm); color: var(--text-muted);">
          검색 결과가 없습니다.
        </div>
      `;
      suggestionsDiv.classList.remove('hidden');
      return;
    }

    // 검색 결과 표시
    suggestionsDiv.innerHTML = filtered.map(s => `
      <div 
        class="student-suggestion" 
        data-id="${s.소속}" 
        data-name="${s.이름}"
        style="
          padding: var(--spacing-sm);
          cursor: pointer;
          transition: background var(--transition-fast);
        "
        onmouseover="this.style.background='var(--bg-secondary)'"
        onmouseout="this.style.background='transparent'"
      >
        <strong>${s.이름}</strong> <span style="color: var(--text-muted);">(${s.소속})</span>
      </div>
    `).join('');

    suggestionsDiv.classList.remove('hidden');

    // 선택 이벤트
    suggestionsDiv.querySelectorAll('.student-suggestion').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.dataset.id;
        const name = item.dataset.name;

        document.getElementById('targetStudentId').value = id;
        document.getElementById('targetStudentName').value = name;
        document.getElementById('targetStudentSearch').value = '';
        document.getElementById('selectedStudentHint').textContent = `선택됨: ${name} (${id})`;
        document.getElementById('selectedStudentHint').style.color = 'var(--success-color)';

        suggestionsDiv.classList.add('hidden');
      });
    });
  });

  // 폼 제출
  const form = document.getElementById('praiseForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handlePraiseSubmit();
  });
}

async function handlePraiseSubmit() {
  const user = auth.getCurrentUser();
  const targetId = document.getElementById('targetStudentId').value;
  const targetName = document.getElementById('targetStudentName').value;
  const praiseContent = document.getElementById('praiseContent').value.trim();
  const errorDiv = document.getElementById('praiseErrorMessage');
  const submitBtn = document.querySelector('#praiseForm button[type="submit"]');

  errorDiv.classList.add('hidden');

  // 유효성 검증
  if (!targetId || !targetName) {
    showPraiseError('칭찬할 학생을 선택해주세요.');
    return;
  }

  if (!praiseContent) {
    showPraiseError('칭찬 내용을 입력해주세요.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = '기록 중...';

  try {
    // 현재 시간
    const now = new Date().toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    // 스프레드시트에 저장
    const values = [
      user.소속,
      user.이름,
      targetId,
      targetName,
      praiseContent,
      now
    ];

    await sheetsAPI.appendRow(CONFIG.SHEETS.PRAISE, values);

    // 성공 팝업
    showSuccessPopup();

  } catch (error) {
    console.error('칭찬 기록 실패:', error);
    showPraiseError('칭찬 기록 중 오류가 발생했습니다.');
    submitBtn.disabled = false;
    submitBtn.textContent = '칭찬 기록하기';
  }
}

function showPraiseError(message) {
  const errorDiv = document.getElementById('praiseErrorMessage');
  errorDiv.className = 'alert alert-error';
  errorDiv.innerHTML = `<span class="alert-icon">❌</span><div>${message}</div>`;
  errorDiv.classList.remove('hidden');
}

function showSuccessPopup() {
  // 팝업 생성
  const popup = document.createElement('div');
  popup.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.25s ease;
  `;

  popup.innerHTML = `
    <div style="
      background: white;
      border-radius: var(--radius-lg);
      padding: var(--spacing-xl);
      max-width: 400px;
      text-align: center;
      box-shadow: var(--shadow-xl);
      animation: slideUp 0.25s ease;
    ">
      <div style="font-size: 4rem; margin-bottom: var(--spacing-md);">✅</div>
      <h2 style="
        font-size: 1.5rem;
        margin-bottom: var(--spacing-sm);
        background: var(--gradient-primary);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      ">기록되었습니다!</h2>
      <p style="color: var(--text-secondary); margin-bottom: var(--spacing-lg);">
        따뜻한 칭찬이 전달되었습니다.
      </p>
      <button 
        id="popupConfirmBtn" 
        class="btn btn-primary"
        style="min-width: 120px;"
      >
        확인
      </button>
    </div>
  `;

  document.body.appendChild(popup);

  // 확인 버튼 클릭 시
  document.getElementById('popupConfirmBtn').addEventListener('click', () => {
    // 팝업 제거
    popup.remove();

    // 로그아웃
    auth.logout();

    // 로그인 페이지로 이동
    window.location.hash = '#login';
  });
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from {
      transform: translateY(30px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
