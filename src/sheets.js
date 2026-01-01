// Google Sheets API 연동 모듈
import CONFIG from './config.js';
import gapiLoader from './gapi-loader.js';

class SheetsAPI {
    constructor() {
        this.isInitialized = false;
    }

    // API 초기화
    async initAPI() {
        try {
            await gapiLoader.init();
            this.isInitialized = true;
            console.log('✅ Google Sheets API 초기화 완료');
        } catch (error) {
            console.error('❌ API 초기화 실패:', error);
            throw error;
        }
    }

    // OAuth 인증 요청
    async authenticate() {
        try {
            await gapiLoader.requestAuth();
            console.log('✅ OAuth 인증 완료');
        } catch (error) {
            console.error('❌ OAuth 인증 실패:', error);
            throw error;
        }
    }

    // 시트 데이터 읽기
    async readSheet(sheetName, range) {
        if (!this.isInitialized) {
            throw new Error('API가 초기화되지 않았습니다.');
        }

        // OAuth 인증 확인 및 자동 요청
        if (!gapiLoader.isAuthenticated()) {
            console.log('OAuth 인증이 필요합니다. 인증 요청 중...');
            await this.authenticate();
        }

        try {
            const response = await gapi.client.sheets.spreadsheets.values.get({
                spreadsheetId: CONFIG.SPREADSHEET_ID,
                range: `${sheetName}!${range}`,
            });
            return response.result.values || [];
        } catch (error) {
            console.error('데이터 읽기 실패:', error);
            // 401 Unauthorized 에러인 경우 재인증 시도
            if (error.status === 401 || error.status === 403) {
                console.log('인증 만료. 재인증 시도 중...');
                await this.authenticate();
                // 재시도
                const response = await gapi.client.sheets.spreadsheets.values.get({
                    spreadsheetId: CONFIG.SPREADSHEET_ID,
                    range: `${sheetName}!${range}`,
                });
                return response.result.values || [];
            }
            throw error;
        }
    }

    // 새 행 추가
    async appendRow(sheetName, values) {
        if (!this.isInitialized) {
            throw new Error('API가 초기화되지 않았습니다.');
        }

        // OAuth 인증 확인
        if (!gapiLoader.isAuthenticated()) {
            await this.authenticate();
        }

        try {
            const response = await gapi.client.sheets.spreadsheets.values.append({
                spreadsheetId: CONFIG.SPREADSHEET_ID,
                range: `${sheetName}!A:A`,
                valueInputOption: 'USER_ENTERED',
                resource: {
                    values: [values]
                }
            });
            return response.result;
        } catch (error) {
            console.error('데이터 추가 실패:', error);
            throw error;
        }
    }

    // 셀 업데이트
    async updateCell(sheetName, range, value) {
        if (!this.isInitialized) {
            throw new Error('API가 초기화되지 않았습니다.');
        }

        // OAuth 인증 확인
        if (!gapiLoader.isAuthenticated()) {
            await this.authenticate();
        }

        try {
            const response = await gapi.client.sheets.spreadsheets.values.update({
                spreadsheetId: CONFIG.SPREADSHEET_ID,
                range: `${sheetName}!${range}`,
                valueInputOption: 'USER_ENTERED',
                resource: {
                    values: [[value]]
                }
            });
            return response.result;
        } catch (error) {
            console.error('셀 업데이트 실패:', error);
            throw error;
        }
    }

    // 학생 검색 (소속 번호로)
    async searchStudent(studentId) {
        const students = await this.readSheet(CONFIG.SHEETS.STUDENTS, 'A:F');

        // 헤더 제외
        const studentData = students.slice(1);

        // 소속 번호로 검색
        const student = studentData.find(row => row[0] === studentId);

        if (student) {
            return {
                소속: student[0],
                이름: student[1],
                암호: student[2],
                이메일: student[3],
                전화번호: student[4],
                등록일시: student[5]
            };
        }

        return null;
    }

    // 모든 학생 목록 가져오기
    async getAllStudents() {
        const students = await this.readSheet(CONFIG.SHEETS.STUDENTS, 'A:B');

        // 헤더 제외하고 반환
        return students.slice(1).map(row => ({
            소속: row[0],
            이름: row[1]
        }));
    }

    // 학생의 목표 목록 가져오기
    async getStudentGoals(studentId, limit = null) {
        const goals = await this.readSheet(CONFIG.SHEETS.GOALS, 'A:E');

        // 헤더 제외
        const goalData = goals.slice(1);

        // 해당 학생의 목표만 필터링
        const studentGoals = goalData
            .filter(row => row[0] === studentId)
            .map(row => ({
                소속: row[0],
                이름: row[1],
                목표내용: row[2],
                작성일시: row[3],
                도달도: row[4] || ''
            }))
            .reverse(); // 최신순 정렬

        // limit이 있으면 해당 개수만 반환
        if (limit) {
            return studentGoals.slice(0, limit);
        }

        return studentGoals;
    }

    // 목표 도달도 업데이트
    async updateGoalProgress(studentId, goalContent, progress) {
        const goals = await this.readSheet(CONFIG.SHEETS.GOALS, 'A:E');

        // 헤더 제외
        const goalData = goals.slice(1);

        // 해당 목표 찾기 (소속 + 목표내용으로 검색)
        const rowIndex = goalData.findIndex(row =>
            row[0] === studentId && row[2] === goalContent
        );

        if (rowIndex === -1) {
            throw new Error('목표를 찾을 수 없습니다.');
        }

        // 실제 행 번호 (헤더 + 1 + rowIndex)
        const actualRow = rowIndex + 2;

        // E열(도달도)에 업데이트
        await this.updateCell(CONFIG.SHEETS.GOALS, `E${actualRow}`, progress);
    }
}

// 싱글톤 인스턴스
const sheetsAPI = new SheetsAPI();

export default sheetsAPI;
