// 자체 인증 시스템
import sheetsAPI from './sheets.js';
import CONFIG from './config.js';

class Auth {
    constructor() {
        this.currentUser = null;
        this.loadSession();
    }

    // 세션 로드
    loadSession() {
        const userData = sessionStorage.getItem('currentUser');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    }

    // 세션 저장
    saveSession(user) {
        this.currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    }

    // 세션 클리어
    clearSession() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
    }

    // 로그인
    async login(studentId, password) {
        try {
            // 스프레드시트에서 학생 정보 검색
            const student = await sheetsAPI.searchStudent(studentId);

            if (!student) {
                throw new Error('등록되지 않은 소속 번호입니다.');
            }

            // 암호 확인
            if (student.암호 !== password) {
                throw new Error('암호가 일치하지 않습니다.');
            }

            // 세션 저장 (암호 제외)
            const userData = {
                소속: student.소속,
                이름: student.이름,
                이메일: student.이메일,
                전화번호: student.전화번호
            };

            this.saveSession(userData);

            return userData;
        } catch (error) {
            console.error('로그인 실패:', error);
            throw error;
        }
    }

    // 로그아웃
    logout() {
        this.clearSession();
    }

    // 현재 사용자 정보 반환
    getCurrentUser() {
        return this.currentUser;
    }

    // 로그인 상태 확인
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // 학생 등록
    async register(studentData) {
        try {
            // 중복 확인
            const existingStudent = await sheetsAPI.searchStudent(studentData.소속);

            if (existingStudent) {
                throw new Error('이미 등록된 소속 번호입니다.');
            }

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

            // 스프레드시트에 추가
            const values = [
                studentData.소속,
                studentData.이름,
                studentData.암호,
                studentData.이메일,
                studentData.전화번호,
                now
            ];

            await sheetsAPI.appendRow(CONFIG.SHEETS.STUDENTS, values);

            return true;
        } catch (error) {
            console.error('등록 실패:', error);
            throw error;
        }
    }
}

// 싱글톤 인스턴스
const auth = new Auth();

export default auth;
