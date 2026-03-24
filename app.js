const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const privateKey = fs.readFileSync(path.join(__dirname, 'private.pem'), 'utf8');
const publicKey = fs.readFileSync(path.join(__dirname, 'public.pem'), 'utf8');

let users = [
    { id: 1, username: 'admin', password: '123', name: '최고관리자', role: 'admin' }
];
let nextId = 2;

// [Login] 비공개키로 서명 (RS256 방식)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        const token = jwt.sign(
            { userId: user.id, role: user.role }, 
            privateKey, 
            { algorithm: 'RS256', expiresIn: '1h' }
        );
        res.json({ token, userId: user.id, role: user.role });
    } else {
        res.status(401).json({ message: "아이디 또는 비밀번호가 틀렸습니다." });
    }
});

// [Signup]
app.post('/api/signup', (req, res) => {
    const { username, password, pwCheck, name, phone, role } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "아이디와 비밀번호를 입력해주세요." });
    }
    if (password !== pwCheck) {
        return res.status(400).json({ message: "비밀번호가 일치하지 않습니다." });
    }

    const exists = users.find(u => u.username === username);
    if (exists) {
        return res.status(409).json({ message: "이미 사용 중인 아이디입니다." });
    }

    const newUser = {
        id: nextId++,
        username,
        password,
        name: name || '',
        phone: phone || '',
        role: role || 'user'
    };
    users.push(newUser);

    res.status(201).json({ message: "회원가입이 완료되었습니다!" });
});

// [BOLA API] 공개키로 검증
app.get('/api/users/:id', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: "인증 토큰이 없습니다." });

    try {
        const decoded = jwt.verify(token, publicKey, { algorithms: ['RS256'] });
        
        const targetId = parseInt(req.params.id);
        const user = users.find(u => u.id === targetId);
        
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "사용자를 찾을 수 없습니다." });
        }
    } catch (err) {
        res.status(403).json({ message: "유효하지 않은 토큰입니다." });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🛡️ RS256 BOLA Lab running on http://localhost:${PORT}`);
    console.log(`🔑 Private/Public Keys loaded successfully.`);
});