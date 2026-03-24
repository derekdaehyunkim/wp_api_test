// keygen.js
const crypto = require('crypto');
const fs = require('fs');

console.log("🔐 RSA-2048 키 쌍 생성을 시작합니다...");

// 1. RSA 2048비트 키 쌍 생성
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
    },
    privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
    }
});

// 2. 파일로 저장
try {
    fs.writeFileSync('private.pem', privateKey);
    fs.writeFileSync('public.pem', publicKey);
    console.log("✅ 생성 완료: private.pem, public.pem 파일이 현재 폴더에 저장되었습니다.");
} catch (err) {
    console.error("❌ 파일 저장 중 오류 발생:", err);
}