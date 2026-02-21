const express = require('express');
const app = express();
const fs = require('fs');

app.use(express.json()); 
app.use(express.static('public')); 

const intentosFallidos = {}; 

app.get('/api/instrumentos', (req, res) => {
    fs.readFile('instrumentos.json', 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Error al leer' });
        res.json(JSON.parse(data));
    });
});

app.post('/api/registro', (req, res) => {
    const { usuario, clave } = req.body;
    if (!usuario || !clave) return res.status(400).json({ exito: false, mensaje: "⚠️ Completa todo." });
    console.log(`📝 Registro: ${usuario}`);
    res.json({ exito: true, mensaje: `¡Registrado correctamente, ${usuario}!` });
});

app.post('/api/login', (req, res) => {
    const { usuario, clave } = req.body;
    const MAX_INTENTOS = 3;

    if (intentosFallidos[usuario] >= MAX_INTENTOS) {
        return res.status(403).json({ exito: false, mensaje: "🚫 Usuario bloqueado." });
    }

    if (usuario === "admin" && clave === "1234") {
        intentosFallidos[usuario] = 0;
        res.json({ exito: true, mensaje: `¡Bienvenido, ${usuario}!` });
    } else {
        intentosFallidos[usuario] = (intentosFallidos[usuario] || 0) + 1;
        const restantes = MAX_INTENTOS - intentosFallidos[usuario];
        res.status(401).json({ exito: false, mensaje: `Clave incorrecta. Quedan ${restantes}.` });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Servidor en http://localhost:${PORT}`));