const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('./db');
const app = express();
app.use(express.json());
app.post('/users', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
            [name, email, hashedPassword]
        );

        res.status(201).json({
            message: 'User registered successfully!',
            user: result.rows[0]
        });

    } 
    catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
app.get('/', (req, res) => {
    res.send('E-commerce Backend is Running!');
});
module.exports = app;