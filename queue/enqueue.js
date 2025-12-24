const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function enqueueTask(inputData) {
    if (typeof inputData !== 'object' || inputData === null) {
        console.error('Invalid input: Task input must be a JSON object.');
        return;
    }

    const client = await pool.connect();
    try {
        const query = `
            INSERT INTO task_queue (input, status)
            VALUES ($1, 'PENDING')
            RETURNING id, created_at;
        `;
        const result = await client.query(query, [inputData]);
        const task = result.rows[0];
        console.log(`Task enqueued: ID ${task.id} at ${task.created_at}`);
    } catch (err) {
        console.error('Error enqueuing task:', err);
    } finally {
        client.release();
    }
}

// Example usage if run directly
if (require.main === module) {
    const input = process.argv[2] ? JSON.parse(process.argv[2]) : { type: 'example', data: 'test payload' };
    enqueueTask(input).then(() => pool.end());
}

module.exports = { enqueueTask };
