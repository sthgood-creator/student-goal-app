import { google } from 'googleapis';

const SPREADSHEET_ID = '1-Qyc1WbvLXUC6LMY12XP7ws8l5Sr3Rv0yq7n9gPS-lk';

// Service Account 인증
async function getAuthClient() {
    // Vercel 환경 변수에서 credentials 가져오기
    const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_KEY
        ? JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY)
        : null;

    if (!credentials) {
        throw new Error('Service account credentials not found');
    }

    return new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
}

// CORS 헤더
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(req, res) {
    // OPTIONS 요청 (CORS preflight)
    if (req.method === 'OPTIONS') {
        return res.status(200).json({});
    }

    const { action } = req.query;

    try {
        const auth = await getAuthClient();
        const sheets = google.sheets({ version: 'v4', auth });

        switch (action) {
            case 'getAllStudents':
                return await getAllStudents(sheets, res);

            case 'getStudentByUsername':
                return await getStudentByUsername(sheets, req, res);

            case 'registerStudent':
                return await registerStudent(sheets, req, res);

            case 'addPraise':
                return await addPraise(sheets, req, res);

            case 'addGoal':
                return await addGoal(sheets, req, res);

            case 'getGoals':
                return await getGoals(sheets, req, res);

            default:
                return res.status(400).json({ error: 'Invalid action' });
        }
    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({ error: error.message });
    }
}

// 모든 학생 목록 가져오기
async function getAllStudents(sheets, res) {
    const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: '학생!A2:E',
    });

    const rows = response.data.values || [];
    const students = rows.map(row => ({
        소속: row[0],
        이름: row[1],
        이메일: row[2],
        전화번호: row[3],
        암호: row[4],
    }));

    return res.status(200).json(students);
}

// 학번으로 학생 찾기
async function getStudentByUsername(sheets, req, res) {
    const { username } = req.body;

    const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: '학생!A2:E',
    });

    const rows = response.data.values || [];
    const student = rows.find(row => row[0] === username);

    if (!student) {
        return res.status(404).json({ error: '학생을 찾을 수 없습니다.' });
    }

    return res.status(200).json({
        소속: student[0],
        이름: student[1],
        이메일: student[2],
        전화번호: student[3],
        암호: student[4],
    });
}

// 학생 등록
async function registerStudent(sheets, req, res) {
    const { student } = req.body;

    await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: '학생!A:E',
        valueInputOption: 'RAW',
        requestBody: {
            values: [[
                student.소속,
                student.이름,
                student.이메일,
                student.전화번호,
                student.암호
            ]],
        },
    });

    return res.status(200).json({ success: true });
}

// 칭찬 기록 추가
async function addPraise(sheets, req, res) {
    const { record } = req.body;

    await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: '칭찬!A:D',
        valueInputOption: 'RAW',
        requestBody: {
            values: [[
                record.보낸사람,
                record.받은사람,
                record.칭찬내용,
                record.날짜
            ]],
        },
    });

    return res.status(200).json({ success: true });
}

// 목표 추가
async function addGoal(sheets, req, res) {
    const { goal } = req.body;

    await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: '목표!A:E',
        valueInputOption: 'RAW',
        requestBody: {
            values: [[
                goal.소속,
                goal.목표내용,
                goal.목표기간,
                goal.도달도,
                goal.날짜
            ]],
        },
    });

    return res.status(200).json({ success: true });
}

// 목표 목록 가져오기
async function getGoals(sheets, req, res) {
    const { username } = req.body;

    const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: '목표!A2:E',
    });

    const rows = response.data.values || [];
    const goals = rows
        .filter(row => row[0] === username)
        .map(row => ({
            소속: row[0],
            목표내용: row[1],
            목표기간: row[2],
            도달도: row[3],
            날짜: row[4],
        }));

    return res.status(200).json(goals);
}
