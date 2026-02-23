-- Drop existing tables if they exist
DROP TABLE IF EXISTS employee_hobbies;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS users;

-- Create users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create employees table with ALL required columns
CREATE TABLE employees (
    id BIGSERIAL PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    birthdate DATE NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    pan VARCHAR(10) UNIQUE NOT NULL,
    profile_pic_path VARCHAR(255),
    address_proof_type VARCHAR(50),
    address_proof_path VARCHAR(255),
    created_at DATE,
    updated_at DATE,
    addr1 VARCHAR(255) NOT NULL,
    addr2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin VARCHAR(6) NOT NULL CHECK (pin ~ '^[1-9][0-9]{5}$')
);

-- Create employee_hobbies table
CREATE TABLE employee_hobbies (
    employee_id BIGINT NOT NULL,
    hobby VARCHAR(50) NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    PRIMARY KEY (employee_id, hobby)
);

-- Create indexes
CREATE INDEX idx_employees_pan ON employees(pan);
CREATE INDEX idx_employees_gender ON employees(gender);
CREATE INDEX idx_employees_city ON employees(city);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);

-- Insert test user (password: admin123)
INSERT INTO users (username, email, password) 
VALUES ('admin', 'admin@axisbank.com', '$2a$10$3eC6S8N6N4N4N4N4N4N4N.SomeHashedPassword');

-- Note: The above password hash is placeholder. 
-- Use BCryptPasswordEncoder to generate real hash.