const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const app = express();

app.use(cors());
app.use(express.json());

const SECRET_KEY = "monitorlab_symbol_5e9441"; 

// 초기 데이터 (ID 1번은 관리자)
let users = [
    { id: 1, username: 'admin', password: '123', name: '관리자', phone: '01012345678', role: 'admin' }
];
let nextId = 2;

// 회원가입
app.post('/api/signup', (req, res) => {
    const { username, password, name, phone, role } = req.body;
    users.push({ id: nextId++, username, password, name, phone, role: role || 'client' });
    res.json({ message: "회원가입 완료!" });
});

// 로그인 (JWT 발급)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        const token = jwt.sign({ userId: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token, userId: user.id, role: user.role });
    } else {
        res.status(401).json({ message: "로그인 실패" });
    }
});

// BOLA 취약점 API (로그인 후 호출되는 가상 API)
app.get('/api/users/:id', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: "토큰 없음" });

    try {
        jwt.verify(token, SECRET_KEY); 
        const user = users.find(u => u.id === parseInt(req.params.id));
        user ? res.json(user) : res.status(404).json({ message: "유저 없음" });
    } catch (err) { res.status(403).json({ message: "유효하지 않은 토큰" }); }
});

app.listen(3000, () => console.log('Backend Server running at http://localhost:3000'));