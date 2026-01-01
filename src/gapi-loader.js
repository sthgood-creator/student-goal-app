// Google API 및 OAuth 인증 로더
import CONFIG from './config.js';

class GAPILoader {
    constructor() {
        this.gapiReady = false;
        this.gisReady = false;
        this.tokenClient = null;
        this.accessToken = null;
    }

    // Google API 및 OAuth 초기화
    async init() {
        return new Promise((resolve, reject) => {
            // Google API Client Library가 로드될 때까지 대기
            const checkGapi = setInterval(() => {
                if (window.gapi) {
                    clearInterval(checkGapi);
                    this.loadGapi().then(() => {
                        this.loadGis().then(resolve).catch(reject);
                    }).catch(reject);
                }
            }, 100);

            // 10초 타임아웃
            setTimeout(() => {
                clearInterval(checkGapi);
                if (!this.gapiReady || !this.gisReady) {
                    reject(new Error('Google API 로드 타임아웃'));
                }
            }, 10000);
        });
    }

    // Google API Client 로드
    async loadGapi() {
        return new Promise((resolve, reject) => {
            gapi.load('client', async () => {
                try {
                    // OAuth 인증을 사용하므로 API Key 없이 초기화
                    await gapi.client.init({
                        discoveryDocs: CONFIG.DISCOVERY_DOCS,
                    });
                    this.gapiReady = true;
                    console.log('✅ Google API Client 초기화 완료');
                    resolve();
                } catch (error) {
                    console.error('❌ Google API Client 초기화 실패:', error);
                    reject(error);
                }
            });
        });
    }

    // Google Identity Services (OAuth) 로드
    async loadGis() {
        return new Promise((resolve, reject) => {
            // GIS 스크립트 동적 로드
            if (!document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
                const script = document.createElement('script');
                script.src = 'https://accounts.google.com/gsi/client';
                script.async = true;
                script.defer = true;
                script.onload = () => {
                    this.initTokenClient();
                    resolve();
                };
                script.onerror = () => {
                    reject(new Error('Google Identity Services 로드 실패'));
                };
                document.head.appendChild(script);
            } else {
                this.initTokenClient();
                resolve();
            }
        });
    }

    // Token Client 초기화
    initTokenClient() {
        this.tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: CONFIG.CLIENT_ID,
            scope: CONFIG.SCOPES,
            callback: (response) => {
                if (response.error !== undefined) {
                    console.error('❌ OAuth 인증 실패:', response);
                    throw response;
                }
                this.accessToken = response.access_token;
                console.log('✅ OAuth 인증 성공');
            },
        });
        this.gisReady = true;
        console.log('✅ Google Identity Services 초기화 완료');
    }

    // OAuth 인증 요청
    async requestAuth() {
        return new Promise((resolve, reject) => {
            if (!this.tokenClient) {
                reject(new Error('Token Client가 초기화되지 않았습니다.'));
                return;
            }

            // 콜백을 Promise로 래핑
            const originalCallback = this.tokenClient.callback;
            this.tokenClient.callback = (response) => {
                if (response.error !== undefined) {
                    console.error('❌ OAuth 인증 실패:', response);
                    this.tokenClient.callback = originalCallback;
                    reject(response);
                    return;
                }
                this.accessToken = response.access_token;
                gapi.client.setToken({ access_token: this.accessToken });
                console.log('✅ OAuth 인증 성공');
                this.tokenClient.callback = originalCallback;
                resolve(this.accessToken);
            };

            // 인증 팝업 표시
            this.tokenClient.requestAccessToken({ prompt: 'consent' });
        });
    }

    // 현재 인증 상태 확인
    isAuthenticated() {
        return this.accessToken !== null && gapi.client.getToken() !== null;
    }

    // 로그아웃 (토큰 제거)
    signOut() {
        if (this.accessToken) {
            google.accounts.oauth2.revoke(this.accessToken, () => {
                console.log('✅ OAuth 토큰 폐기 완료');
            });
            this.accessToken = null;
        }
        gapi.client.setToken(null);
    }
}

// 싱글톤 인스턴스
const gapiLoader = new GAPILoader();

export default gapiLoader;
