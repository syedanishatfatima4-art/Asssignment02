const request = require('supertest');
const app = require('./server');
const pool = require('./db');

const testEmail = `test-${Date.now()}@example.com`;

describe('POST /users Integration Test', () => {

    // Create table before running tests
    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            )
        `);
    });

    // Delete test data after testing
    afterAll(async () => {
        await pool.query(
            'DELETE FROM users WHERE email = $1',
            [testEmail]
        );

        await pool.end();
    });

    test('should create a user and store it in PostgreSQL', async () => {

        const response = await request(app)
            .post('/users')
            .send({
                name: 'Integration Test User',
                email: testEmail,
                password: 'Test@12345'
            });

        expect(response.status).toBe(201);
        expect(response.body.user.name).toBe('Integration Test User');
        expect(response.body.user.email).toBe(testEmail);

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [testEmail]
        );

        expect(result.rows.length).toBe(1);
        expect(result.rows[0].name).toBe('Integration Test User');
        expect(result.rows[0].password).not.toBe('Test@12345');
    });

});