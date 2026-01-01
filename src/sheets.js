// Vercel API를 통한 Sheets 접근
const API_BASE = 'https://student-goal-app.vercel.app/api/sheets';

const sheetsAPI = {
    // 모든 학생 가져오기
    async getAllStudents() {
        const response = await fetch(`${API_BASE}?action=getAllStudents`);
        if (!response.ok) throw new Error('학생 목록을 가져오는데 실패했습니다.');
        return await response.json();
    },

    // 학번으로 학생 찾기
    async getStudentByUsername(username) {
        const response = await fetch(`${API_BASE}?action=getStudentByUsername`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('학생을 찾을 수 없습니다.');
            }
            throw new Error('학생 정보를 가져오는데 실패했습니다.');
        }

        return await response.json();
    },

    // 학생 등록
    async registerStudent(student) {
        const response = await fetch(`${API_BASE}?action=registerStudent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ student }),
        });

        if (!response.ok) throw new Error('학생 등록에 실패했습니다.');
        return await response.json();
    },

    // 칭찬 기록 추가
    async addPraiseRecord(record) {
        const response = await fetch(`${API_BASE}?action=addPraise`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ record }),
        });

        if (!response.ok) throw new Error('칭찬 기록 저장에 실패했습니다.');
        return await response.json();
    },

    // 목표 추가
    async addGoal(goal) {
        const response = await fetch(`${API_BASE}?action=addGoal`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ goal }),
        });

        if (!response.ok) throw new Error('목표 저장에 실패했습니다.');
        return await response.json();
    },

    // 목표 목록 가져오기
    async getGoals(username) {
        const response = await fetch(`${API_BASE}?action=getGoals`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
        });

        if (!response.ok) throw new Error('목표 목록을 가져오는데 실패했습니다.');
        return await response.json();
    },
};

export default sheetsAPI;
