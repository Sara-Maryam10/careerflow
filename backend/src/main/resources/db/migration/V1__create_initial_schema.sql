CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE app_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    company_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(150) NOT NULL,
    job_description TEXT,
    location VARCHAR(150),
    employment_type VARCHAR(30),
    work_arrangement VARCHAR(30),
    application_date DATE NOT NULL,
    job_url VARCHAR(2048),
    salary_expectation NUMERIC(12,2),
    status VARCHAR(30) NOT NULL DEFAULT 'APPLIED',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_application_status CHECK (
        status IN ('APPLIED', 'SCREENING', 'INTERVIEW',
                   'OFFER', 'REJECTED', 'WITHDRAWN')
    )
);

CREATE TABLE interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
    interview_round VARCHAR(100) NOT NULL,
    interview_date_time TIMESTAMPTZ NOT NULL,
    interview_type VARCHAR(30),
    meeting_url VARCHAR(2048),
    location VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_applications_user
    ON job_applications(user_id);

CREATE INDEX idx_applications_user_status
    ON job_applications(user_id, status);

CREATE INDEX idx_applications_date
    ON job_applications(user_id, application_date DESC);

CREATE INDEX idx_interviews_application
    ON interviews(application_id);

CREATE INDEX idx_interviews_datetime
    ON interviews(interview_date_time);