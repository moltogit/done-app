# Database Schema for "Done"

## Overview
This schema is designed to support the "Done" Task Management Application. It follows a normalized PostgreSQL structure.
Authenticaiton is simplified for the MVP (fixed `userId`), but the schema includes `users` table for future extensibility.
The "Eisenhower Matrix" is implemented as a calculated view based on the `priority` field, rather than a separate table.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ LISTS : owns
    USERS ||--o{ TASKS : owns
    USERS ||--o{ TAGS : owns
    USERS ||--o{ HABITS : tracks
    USERS ||--o{ POMODORO_SESSIONS : performs
    
    LISTS ||--o{ TASKS : contains
    
    TASKS ||--o{ TASKS : parent_of_subtasks
    TASKS }o--o{ TAGS : labeled_with
    TASKS ||--o{ POMODORO_SESSIONS : tracked_in
    
    HABITS ||--o{ HABIT_LOGS : has_daily_records

    USERS {
        uuid id PK
        string username
        string email
        timestamp created_at
    }

    LISTS {
        uuid id PK
        uuid user_id FK
        string name
        string color
        string type "user | folder | smart"
        timestamp created_at
    }

    TASKS {
        uuid id PK
        uuid user_id FK
        uuid list_id FK
        uuid parent_id FK "Nullable, for subtasks"
        string title
        text description
        boolean is_completed
        timestamp due_date
        enum priority "high, medium, low, none"
        enum status "todo, in_progress, completed"
        integer order_index "For sort order"
        timestamp created_at
        timestamp updated_at
    }

    TAGS {
        uuid id PK
        uuid user_id FK
        string name
        string color
        timestamp created_at
    }

    TASK_TAGS {
        uuid task_id PK, FK
        uuid tag_id PK, FK
    }

    HABITS {
        uuid id PK
        uuid user_id FK
        string name
        string description
        string color
        string icon
        integer target_value "e.g. 10 (minutes/pages)"
        string target_unit "e.g. minutes"
        integer frequency_days "Target days per week? Simplification: Daily"
        integer current_streak
        integer best_streak
        timestamp created_at
    }

    HABIT_LOGS {
        uuid id PK
        uuid habit_id FK
        date log_date
        integer value "Amount completed"
        boolean is_completed "If value >= target"
        timestamp created_at
    }

    POMODORO_SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid task_id FK "Nullable"
        timestamp start_time
        timestamp end_time
        integer duration_minutes
        enum type "work, short_break, long_break"
    }
```

## SQL Schema (PostgreSQL)

```sql
-- Enums
CREATE TYPE task_priority AS ENUM ('high', 'medium', 'low', 'none');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'completed');
CREATE TYPE pomodoro_type AS ENUM ('work', 'short_break', 'long_break');

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lists (Categories like Work, Personal)
CREATE TABLE lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#808080', -- Hex code
    is_system BOOLEAN DEFAULT FALSE, -- For inbox, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tags (Urgent, Meetings)
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tasks
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    list_id UUID REFERENCES lists(id) ON DELETE SET NULL, -- Nullable for Inbox
    parent_id UUID REFERENCES tasks(id) ON DELETE CASCADE, -- For subtasks
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    status task_status DEFAULT 'todo', -- For Kanban column mapping
    priority task_priority DEFAULT 'none',
    due_date TIMESTAMP WITH TIME ZONE,
    order_index INTEGER DEFAULT 0, -- For manual sorting
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Task_Tags (Many-to-Many)
CREATE TABLE task_tags (
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);

-- Habits
CREATE TABLE habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7),
    icon VARCHAR(50), -- Icon name identifier
    target_value INTEGER DEFAULT 1, -- e.g. 10 minutes
    target_unit VARCHAR(20), -- e.g. 'minutes', 'pages'
    current_streak INTEGER DEFAULT 0,
    best_streak INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habit Logs (Daily Layout)
CREATE TABLE habit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    value INTEGER DEFAULT 0,
    is_completed BOOLEAN Generated Always AS (value >= (SELECT target_value FROM habits WHERE id = habit_id)) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(habit_id, log_date)
);

-- Pomodoro Sessions
CREATE TABLE pomodoro_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER,
    session_type pomodoro_type DEFAULT 'work',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- VIEW: Eisenhower Matrix
-- Maps Task Priorities to Quadrants
CREATE VIEW view_eisenhower_matrix AS
SELECT 
    t.id,
    t.title,
    t.user_id,
    CASE 
        WHEN t.priority = 'high' THEN 'urgent_important'      -- Do First
        WHEN t.priority = 'medium' THEN 'urgent_not_important' -- Delegate (Based on mockup logic)
        WHEN t.priority = 'low' THEN 'not_urgent_important'    -- Schedule
        ELSE 'not_urgent_not_important'                        -- Eliminate
    END AS quadrant
FROM tasks t
WHERE t.is_completed = FALSE;
```
