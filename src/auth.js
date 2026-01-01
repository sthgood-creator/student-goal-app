// 인증 관리 (Google OAuth 제거)
import sheetsAPI from './sheets.js';

const auth = {
    currentUser: null,

    // 회원가입
    async register(userData) {
        try {
            // Sheets API를 통해 학생 등록
            await sheetsAPI.registerStudent(userData);

            // 자동 로그인
            this.currentUser = {
                소속: userData.소속,
                이름: userData.이름,
                이메일: userData.이메일,
                전화번호: userData.전화번호,
            };

            // 로컬 스토리지에 저장
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            return this.currentUser;
        } catch (error) {
            console.error('회원가입 실패:', error);
            throw error;
        }
    },

    // 로그인
    async login(username, password) {
        try {
            // Sheets에서 학생 정보 가져오기
            const student = await sheetsAPI.getStudentByUsername(username);

            // 암호 확인
            if (student.암호 !== password) {
                throw new Error('암호가 일치하지 않습니다.');
            }

            // 로그인 성공
            this.currentUser = {
                소속: student.소속,
                이름: student.이름,
                이메일: student.이메일,
                전화번호: student.전화번호,
            };

            // 로컬 스토리지에 저장
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            return this.currentUser;
        } catch (error) {
            console.error('로그인 실패:', error);
            throw error;
        }
    },

    // 로그아웃
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    },

    // 현재 사용자 가져오기
    getCurrentUser() {
        if (!this.currentUser) {
            const stored = localStorage.getItem('currentUser');
            if (stored) {
                this.currentUser = JSON.parse(stored);
            }
        }
        return this.currentUser;
    },

    // 로그인 여부 확인
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },
};

export default auth;
