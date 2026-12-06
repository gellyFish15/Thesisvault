DROP TABLE IF EXISTS title_proposals;
DROP TABLE IF EXISTS research_records;
DROP TABLE IF EXISTS programs;
DROP TABLE IF EXISTS users;

-- ========== TABLES ==========
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('student','coordinator') NOT NULL
);

CREATE TABLE programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  program_name VARCHAR(100) NOT NULL,
  description TEXT
);

CREATE TABLE research_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  authors VARCHAR(255) NOT NULL,
  `year` INT NOT NULL,
  abstract TEXT,
  pdf_file VARCHAR(255),
  program_id INT NOT NULL,
  FOREIGN KEY (program_id) REFERENCES programs(id)
);

CREATE TABLE title_proposals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  abstract TEXT,
  student_id INT NOT NULL,
  program_id INT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (program_id) REFERENCES programs(id)
);

-- ========== SAMPLE DATA ==========
-- Logins: coordinator / coord@123   and   2024-1-00001 to 2024-1-00003 / student@123
INSERT INTO users (username, password, full_name, role) VALUES
('coordinator',  '$2y$12$jsUnszWvNGgd.vtEa3QCzOr8dnHhc0BMFcoVv0vGvybkltVYD8W12', 'Research Coordinator', 'coordinator'),
('2024-1-00001', '$2y$12$THLqM2UEN6BzbOKCI0Mj2O3US1Ej5z7kPQSkU8Go5pfOhyEXyUQDW', 'Student One',          'student'),
('2024-1-00002', '$2y$12$THLqM2UEN6BzbOKCI0Mj2O3US1Ej5z7kPQSkU8Go5pfOhyEXyUQDW', 'Student Two',          'student'),
('2024-1-00003', '$2y$12$THLqM2UEN6BzbOKCI0Mj2O3US1Ej5z7kPQSkU8Go5pfOhyEXyUQDW', 'Student Three',        'student');

INSERT INTO programs (program_name, description) VALUES
('BSIT',  'Bachelor of Science in Information Technology'),
('BSBA',  'Bachelor of Science in Business Administration'),
('BSEED', 'Bachelor of Secondary Education');

INSERT INTO research_records (title, authors, `year`, abstract, pdf_file, program_id) VALUES
('Online Enrollment System for Small Colleges', 'Sample Author A', 2022, 'Sample abstract.', 'sample1.pdf', 1),
('Barangay Health Monitoring Mobile Application', 'Sample Author B', 2021, 'Sample abstract.', 'sample2.pdf', 1),
('Customer Satisfaction in Local Coffee Shops', 'Sample Author C', 2023, 'Sample abstract.', 'sample3.pdf', 2),
('Financial Literacy Among Small Business Owners', 'Sample Author D', 2020, 'Sample abstract.', 'sample4.pdf', 2),
('Reading Comprehension Strategies for Grade 6 Learners', 'Sample Author E', 2022, 'Sample abstract.', 'sample5.pdf', 3),
('Effects of Games on Student Motivation in Mathematics', 'Sample Author F', 2023, 'Sample abstract.', 'sample6.pdf', 3);

-- Student One and Student Two each own one proposal (tests rule 3: students see only their own)
INSERT INTO title_proposals (title, abstract, student_id, program_id, status) VALUES
('Smart Waste Segregation Monitoring System', 'Sample abstract.', 2, 1, 'pending'),
('Library Book Reservation Web Application',  'Sample abstract.', 3, 1, 'approved');

-- ========== TEST CASES FOR POSTMAN (Activity #4) ==========
-- PASS rule 7: "Smart Waste Segregation Monitoring System" has no close match in research_records.
-- FAIL rule 7: "Online Enrollment System for Small Colleges" is almost identical to record #1 -> 409.
-- FAIL rule 4: log in as 2024-1-00001 and try to approve a proposal -> 403.
-- FAIL rule 6: submit a proposal with program_id 99 -> error.