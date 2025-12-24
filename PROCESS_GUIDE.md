# Node.js PostgreSQL Queue Process Guide

This document outlines the complete steps to set up, run, and verify the queued task processing system.

## 1. Prerequisites
- **Node.js** installed (v14+ recommended).
- **PostgreSQL** installed and running.

## 2. Setup & Configuration

### A. Environment
1.  Ensure you have a `.env` file in the root directory.
2.  Add your database connection string:
    ```env
    DATABASE_URL=postgres://username:password@localhost:5432/queuedb
    ```

### B. Dependencies
Install the required Node.js packages:
```bash
npm install pg dotenv
```

### C. Database Initialization
Run the setup script to create the `task_queue` table and necessary types:
```bash
node setup.js
```
*If the database `queuedb` does not exist, run `node create_db.js` first.*

## 3. The Queue Process Workflow

The system consists of three main parts: **Enqueueing**, **Processing**, and **Monitoring**.

### Step 1: Enqueue a Task (Producer)
To add a task to the queue, run the `enqueue.js` script. You must provide a JSON string as the argument.

**Command:**
```bash
node enqueue.js "{\"type\":\"email\", \"user\":\"alice@example.com\"}"
```
*Note: On Windows PowerShell, use backslash `\` to escape the inner quotes.*

**What happens:**
- Validates input is JSON.
- Inserts row into `task_queue` with status `PENDING`.
- Logs the new Task ID.

### Step 2: Start the Worker (Consumer)
The worker processes tasks from the queue. It should run continuously in the background.

**Command:**
```bash
node worker.js
```

**What happens:**
- **Polls** the database every second for `PENDING` tasks.
- **Locks** the oldest task using `FOR UPDATE SKIP LOCKED` (atomic safety).
- **Updates** status to `PROCESSING`.
- Simulates work (2-second delay).
- **Finalizes** the task by updating status to `COMPLETED` (or `FAILED` if error).

### Step 3: Monitor Status
Check the current state of the queue at any time.

**Command:**
```bash
node monitor.js
```

**What happens:**
- Displays a count of tasks by status (PENDING, PROCESSING, COMPLETED).
- Lists the most recent 10 tasks with their timestamps and errors.

## 4. Resetting the Queue
If you want to clear all tasks and start fresh (WARNING: This deletes data):
1.  Open your database client or `psql`.
2.  Run: `TRUNCATE task_queue RESTART IDENTITY;`

## 5. Troubleshooting
- **Connection Refused**: Check if PostgreSQL is running and credentials in `.env` are correct.
- **Syntax Error in JSON**: Ensure you escaped quotes correctly when running `enqueue.js`.
- **Worker not picking up**: Check `monitor.js` to see if tasks are stuck in `PROCESSING` (orphaned) or if `status` is actually `PENDING`.
