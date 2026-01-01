// Google Sheets API 설정
const CONFIG = {
    // OAuth 2.0 Client ID
    CLIENT_ID: '631925566966-h2ua8sji628gisgsj8nhvd9s00ja66u8.apps.googleusercontent.com',

    // Google Sheets API Key
    API_KEY: 'AIzaSyCn8eB46yhuPushJly-ZuLOzavC4tGk960',

    // 스프레드시트 ID
    SPREADSHEET_ID: '1-Qyc1WbvLXUC6LMY12XP7ws8l5Sr3Rv0yq7n9gPSNPk',

    // 시트 이름
    SHEETS: {
        STUDENTS: '학생정보',
        GOALS: '목표설정',
        PRAISE: '칭찬기록'
    },

    // API 설정
    DISCOVERY_DOCS: ['https://sheets.googleapis.com/$discovery/rest?version=v4'],
    SCOPES: 'https://www.googleapis.com/auth/spreadsheets'
};

export default CONFIG;
