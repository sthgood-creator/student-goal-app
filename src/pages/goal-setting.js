// 목표 설정 페이지
import auth from '../auth.js';
import sheetsAPI from '../sheets.js';
import CONFIG from '../config.js';

export function renderGoalSettingPage() {
    const user = auth.getCurrentUser();

    return `
    <div class="page">
      <!-- 환영 메시지 -->
      <div class="card">
        <h2 class="card-title">안녕하세요, ${user.이름}님! 👋</h2>
        <p class="card-subtitle">${user.소속}</p>
      </div>

      <!-- 최근 목표 평가 -->
      <div class="card" id="evaluationSection">
        <div class="card-header">
          <h3 class="card-title" style="font-size: 1.5rem;">최근 목표 평가</h3>
          <p class="card-subtitle">가장 최근에 설정한 목표의 도달도를 평가해주세요</p>
        </div>
        <div id="recentGoalContent">
          <div class="spinner"></div>
        </div>
      </div>

      <!-- 새 목표 설정 -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title" style="font-size: 1.5rem;">오늘의 목표 설정</h3>
          <p class="card-subtitle">새로운 목표를 작성해주세요</p>
        </div>
        
        <form id="goalForm">
          <div class="form-group">
            <label for="goalContent" class="form-label">목표 내용</label>
            <textarea 
              id="goalContent" 
              class="form-textarea" 
              placeholder="오늘 달성하고 싶은 목표를 입력하세요"
              required
            ></textarea>
          </div>

          <div id="goalErrorMessage" class="hidden"></div>

          <button type="submit" class="btn btn-success btn-block">목표 저장하기</button>
        </form>
      </div>

      <!-- 최근 7개 목표 및 평균 -->
      <div class="stats-card" id="averageStats">
        <div class="spinner"></div>
      </div>

      <div class="card" id="recentGoalsSection">
        <div class="card-header">
          <h3 class="card-title" style="font-size: 1.5rem;">최근 목표 기록</h3>
        </div>
        <div id="recentGoalsList">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `;
}

export async function initGoalSettingPage() {
    const user = auth.getCurrentUser();

    // 최근 목표 불러오기
    await loadRecentGoal();
    await loadRecentGoals();

    // 목표 설정 폼 이벤트
    const form = document.getElementById('goalForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleGoalSubmit();
    });
}

// 최근 목표 불러오기 (평가용)
async function loadRecentGoal() {
    const user = auth.getCurrentUser();
    const recentGoalContent = document.getElementById('recentGoalContent');

    try {
        const goals = await sheetsAPI.getStudentGoals(user.소속, 1);

        if (goals.length === 0 || goals[0].도달도) {
            recentGoalContent.innerHTML = `
        <p class="text-center" style="color: var(--text-muted);">
          평가할 목표가 없습니다. 새로운 목표를 설정해주세요.
        </p>
      `;
            return;
        }

        const goal = goals[0];
        recentGoalContent.innerHTML = `
      <div class="goal-card">
        <div class="goal-content">${goal.목표내용}</div>
        <div class="goal-meta">
          <span>작성: ${goal.작성일시}</span>
        </div>
      </div>
      
      <div class="form-group mt-md">
        <label class="form-label">도달도 평가 (1-10점)</label>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => `
            <button 
              type="button" 
              class="btn btn-secondary score-btn" 
              data-score="${score}"
              style="flex: 1; min-width: 50px;"
            >
              ${score}
            </button>
          `).join('')}
        </div>
        <p class="form-hint">1 = 최저, 10 = 최고</p>
      </div>
    `;

        // 점수 버튼 이벤트
        const scoreButtons = recentGoalContent.querySelectorAll('.score-btn');
        scoreButtons.forEach(btn => {
            btn.addEventListener('click', async () => {
                const score = btn.dataset.score;
                await handleEvaluation(goal.목표내용, score);
            });
        });

    } catch (error) {
        console.error('최근 목표 불러오기 실패:', error);
        recentGoalContent.innerHTML = `
      <div class="alert alert-error">
        <span class="alert-icon">❌</span>
        <div>목표를 불러오는 중 오류가 발생했습니다.</div>
      </div>
    `;
    }
}

// 도달도 평가 처리
async function handleEvaluation(goalContent, score) {
    const user = auth.getCurrentUser();
    const recentGoalContent = document.getElementById('recentGoalContent');

    try {
        await sheetsAPI.updateGoalProgress(user.소속, goalContent, score);

        recentGoalContent.innerHTML = `
      <div class="alert alert-success">
        <span class="alert-icon">✅</span>
        <div>도달도 평가가 완료되었습니다! (${score}점)</div>
      </div>
    `;

        // 최근 목표 목록 새로고침
        await loadRecentGoals();

    } catch (error) {
        console.error('평가 실패:', error);
        alert('평가 저장 중 오류가 발생했습니다.');
    }
}

// 최근 7개 목표 불러오기
async function loadRecentGoals() {
    const user = auth.getCurrentUser();
    const recentGoalsList = document.getElementById('recentGoalsList');
    const averageStats = document.getElementById('averageStats');

    try {
        const goals = await sheetsAPI.getStudentGoals(user.소속, 7);

        if (goals.length === 0) {
            recentGoalsList.innerHTML = `
        <p class="text-center" style="color: var(--text-muted);">
          아직 설정한 목표가 없습니다.
        </p>
      `;
            averageStats.innerHTML = `
        <div class="stats-value">-</div>
        <div class="stats-label">평균 도달도</div>
      `;
            return;
        }

        // 평균 도달도 계산
        const evaluatedGoals = goals.filter(g => g.도달도 && g.도달도 !== '');
        let average = 0;
        if (evaluatedGoals.length > 0) {
            const sum = evaluatedGoals.reduce((acc, g) => acc + parseFloat(g.도달도), 0);
            average = (sum / evaluatedGoals.length).toFixed(1);
        }

        averageStats.innerHTML = `
      <div class="stats-value">${average > 0 ? average : '-'}</div>
      <div class="stats-label">평균 도달도 (최근 ${evaluatedGoals.length}개)</div>
    `;

        // 목표 목록 렌더링
        recentGoalsList.innerHTML = goals.map(goal => `
      <div class="goal-card">
        <div class="goal-content">${goal.목표내용}</div>
        <div class="goal-meta">
          <span>${goal.작성일시}</span>
          <span class="goal-progress">
            ${goal.도달도 ? `도달도: ${goal.도달도}점` : '미평가'}
          </span>
        </div>
      </div>
    `).join('');

    } catch (error) {
        console.error('최근 목표 불러오기 실패:', error);
        recentGoalsList.innerHTML = `
      <div class="alert alert-error">
        <span class="alert-icon">❌</span>
        <div>목표를 불러오는 중 오류가 발생했습니다.</div>
      </div>
    `;
    }
}

// 새 목표 저장
async function handleGoalSubmit() {
    const user = auth.getCurrentUser();
    const goalContent = document.getElementById('goalContent').value.trim();
    const errorDiv = document.getElementById('goalErrorMessage');
    const submitBtn = document.querySelector('#goalForm button[type="submit"]');

    errorDiv.classList.add('hidden');

    if (!goalContent) {
        showGoalError('목표 내용을 입력해주세요.');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '저장 중...';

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
            goalContent,
            now,
            '' // 도달도는 비워둠
        ];

        await sheetsAPI.appendRow(CONFIG.SHEETS.GOALS, values);

        // 성공 메시지
        showGoalSuccess('목표가 저장되었습니다! 칭찬 기록 페이지로 이동합니다...');

        // 폼 초기화
        document.getElementById('goalContent').value = '';

        // 2초 후 칭찬 페이지로 이동
        setTimeout(() => {
            window.location.hash = '#praise';
        }, 2000);

    } catch (error) {
        console.error('목표 저장 실패:', error);
        showGoalError('목표 저장 중 오류가 발생했습니다.');
        submitBtn.disabled = false;
        submitBtn.textContent = '목표 저장하기';
    }
}

function showGoalError(message) {
    const errorDiv = document.getElementById('goalErrorMessage');
    errorDiv.className = 'alert alert-error';
    errorDiv.innerHTML = `<span class="alert-icon">❌</span><div>${message}</div>`;
    errorDiv.classList.remove('hidden');
}

function showGoalSuccess(message) {
    const errorDiv = document.getElementById('goalErrorMessage');
    errorDiv.className = 'alert alert-success';
    errorDiv.innerHTML = `<span class="alert-icon">✅</span><div>${message}</div>`;
    errorDiv.classList.remove('hidden');
}
