CREATE TABLE IF NOT EXISTS sys_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    age INTEGER,
    gender VARCHAR(10),
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'user',
    status INTEGER DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS exercise (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    difficulty_level INTEGER DEFAULT 1,
    description TEXT,
    standard_points TEXT,
    target_muscles VARCHAR(200),
    estimated_duration INTEGER DEFAULT 300,
    calories_burned INTEGER DEFAULT 50,
    suitable_for VARCHAR(200),
    caution TEXT,
    video_url VARCHAR(500),
    status INTEGER DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS training_session (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration INTEGER,
    completion_status VARCHAR(20) DEFAULT 'ongoing',
    total_score INTEGER DEFAULT 0,
    accuracy_score INTEGER DEFAULT 0,
    posture_score INTEGER DEFAULT 0,
    endurance_score INTEGER DEFAULT 0,
    feedback TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS motion_capture (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    frame_number INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    joint_data TEXT,
    angle_data TEXT,
    accuracy_score INTEGER DEFAULT 0,
    deviation_angles TEXT,
    correction_suggestions TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS assessment_report (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    session_id INTEGER NOT NULL,
    report_date DATE NOT NULL,
    overall_score INTEGER DEFAULT 0,
    accuracy_score INTEGER DEFAULT 0,
    posture_score INTEGER DEFAULT 0,
    endurance_score INTEGER DEFAULT 0,
    progress_score INTEGER DEFAULT 0,
    strength_analysis TEXT,
    weakness_analysis TEXT,
    improvement_suggestions TEXT,
    training_plan TEXT,
    medical_advice TEXT,
    report_data TEXT,
    status INTEGER DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS training_plan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    exercises TEXT,
    frequency_per_week INTEGER DEFAULT 3,
    target_duration INTEGER DEFAULT 1800,
    status INTEGER DEFAULT 1,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS health_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    record_date DATE NOT NULL,
    heart_rate INTEGER,
    blood_pressure_high INTEGER,
    blood_pressure_low INTEGER,
    blood_oxygen INTEGER,
    weight REAL,
    height INTEGER,
    bmi REAL,
    pain_level INTEGER,
    notes TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_user_username ON sys_user(username);
CREATE INDEX IF NOT EXISTS idx_session_user_id ON training_session(user_id);
CREATE INDEX IF NOT EXISTS idx_session_exercise_id ON training_session(exercise_id);
CREATE INDEX IF NOT EXISTS idx_capture_session_id ON motion_capture(session_id);
CREATE INDEX IF NOT EXISTS idx_report_user_id ON assessment_report(user_id);
CREATE INDEX IF NOT EXISTS idx_report_session_id ON assessment_report(session_id);
CREATE INDEX IF NOT EXISTS idx_plan_user_id ON training_plan(user_id);
CREATE INDEX IF NOT EXISTS idx_health_user_id ON health_data(user_id);
