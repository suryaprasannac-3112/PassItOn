-- PassItOn: Campus Resource Sharing & Learning Platform
-- MySQL 8.0 DDL Schema Definition

CREATE DATABASE IF NOT EXISTS passiton_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE passiton_db;

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(120) NOT NULL,
    department VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_STUDENT',
    roll_number VARCHAR(50),
    employee_id VARCHAR(50),
    trust_score INT NOT NULL DEFAULT 100,
    is_campus_verified BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
    deletion_requested BOOLEAN NOT NULL DEFAULT FALSE,
    deletion_reason VARCHAR(500),
    deletion_requested_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_department (department),
    INDEX idx_user_role (role)
);

-- 1b. Account Deletion Requests Table
CREATE TABLE IF NOT EXISTS account_deletion_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    user_email VARCHAR(120) NOT NULL,
    user_role VARCHAR(30) NOT NULL,
    department VARCHAR(100),
    roll_number VARCHAR(50),
    employee_id VARCHAR(50),
    reason VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    admin_notes VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    INDEX idx_deletion_status (status),
    INDEX idx_deletion_user (user_id)
);

-- 2. Resource Items table
CREATE TABLE IF NOT EXISTS resource_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    course_code VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    listing_type VARCHAR(30) NOT NULL,
    condition_status VARCHAR(30) NOT NULL DEFAULT 'GOOD',
    price DECIMAL(10, 2),
    location VARCHAR(200),
    file_path VARCHAR(300),
    file_name VARCHAR(200),
    file_size BIGINT,
    uploader_id BIGINT NOT NULL,
    availability VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    download_count INT NOT NULL DEFAULT 0,
    average_rating DOUBLE NOT NULL DEFAULT 0.0,
    review_count INT NOT NULL DEFAULT 0,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    verified_by_id BIGINT,
    verified_at DATETIME,
    visibility VARCHAR(30) NOT NULL DEFAULT 'CAMPUS',
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resource_uploader FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_resource_verifier FOREIGN KEY (verified_by_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_course_code (course_code),
    INDEX idx_department (department),
    INDEX idx_category (category),
    INDEX idx_res_title (title),
    INDEX idx_res_availability (availability),
    INDEX idx_res_verification (verification_status),
    INDEX idx_res_visibility (visibility)
);

-- 3. Resource Images
CREATE TABLE IF NOT EXISTS resource_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    image_url VARCHAR(300) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_size BIGINT,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_img_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    INDEX idx_img_resource (resource_item_id)
);

-- 4. Wishlist Items
CREATE TABLE IF NOT EXISTS wishlist_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resource_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_wishlist_user_resource UNIQUE (user_id, resource_id),
    CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_resource FOREIGN KEY (resource_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    INDEX idx_wishlist_user (user_id),
    INDEX idx_wishlist_resource (resource_id)
);

-- 5. Exchange Proposals (Peer Material Swaps & Borrowing)
CREATE TABLE IF NOT EXISTS exchange_proposals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    target_item_id BIGINT NOT NULL,
    proposer_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    offered_title VARCHAR(200) NOT NULL,
    offered_description TEXT,
    offered_condition VARCHAR(30) NOT NULL DEFAULT 'GOOD',
    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED',
    owner_handover_otp VARCHAR(10),
    proposer_handover_otp VARCHAR(10),
    qr_verification_token VARCHAR(100),
    qr_token_used BOOLEAN NOT NULL DEFAULT FALSE,
    qr_generated_at DATETIME,
    borrow_days INT NOT NULL DEFAULT 14,
    borrowed_at DATETIME,
    due_date DATETIME,
    returned_at DATETIME,
    owner_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    proposer_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    meeting_location VARCHAR(200),
    rejection_reason VARCHAR(250),
    cancellation_reason VARCHAR(250),
    accepted_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_exchange_target FOREIGN KEY (target_item_id) REFERENCES resource_items(id) ON DELETE RESTRICT,
    CONSTRAINT fk_exchange_proposer FOREIGN KEY (proposer_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_exchange_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_exchange_target (target_item_id),
    INDEX idx_exchange_proposer (proposer_id),
    INDEX idx_exchange_owner (owner_id),
    INDEX idx_exchange_status (status),
    INDEX idx_exchange_due_date (due_date)
);

-- 6. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_id BIGINT,
    related_entity_type VARCHAR(60),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notification_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_recipient (recipient_id),
    INDEX idx_notif_unread (recipient_id, is_read)
);

-- 7. Moderation Reports
CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_user_id BIGINT,
    reported_resource_id BIGINT,
    reason VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    resolved_by_id BIGINT,
    resolved_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_report_user FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_report_resource FOREIGN KEY (reported_resource_id) REFERENCES resource_items(id) ON DELETE SET NULL,
    CONSTRAINT fk_report_resolver FOREIGN KEY (resolved_by_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_report_status (status),
    INDEX idx_report_reporter (reporter_id),
    INDEX idx_report_resource (reported_resource_id),
    INDEX idx_report_user (reported_user_id)
);

-- 8. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_id BIGINT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id BIGINT,
    metadata VARCHAR(2000),
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_action (action),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_timestamp (timestamp)
);

-- 9. Exchange Audit Logs (Material Inspection Tracking)
CREATE TABLE IF NOT EXISTS exchange_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exchange_proposal_id BIGINT NOT NULL,
    inspector_id BIGINT NOT NULL,
    audit_role VARCHAR(30) NOT NULL,
    condition_grade VARCHAR(30) NOT NULL,
    notes VARCHAR(500),
    damage_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_exchange FOREIGN KEY (exchange_proposal_id) REFERENCES exchange_proposals(id) ON DELETE CASCADE,
    CONSTRAINT fk_audit_exchange_inspector FOREIGN KEY (inspector_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. Peer Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    rating INT NOT NULL,
    comment VARCHAR(1000) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_review_user_resource UNIQUE (user_id, resource_item_id),
    CONSTRAINT fk_review_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 11. Academic Discussion Comments
CREATE TABLE IF NOT EXISTS discussion_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    parent_comment_id BIGINT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comment_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Student Favorites
CREATE TABLE IF NOT EXISTS favorite_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resource_item_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_resource_favorite UNIQUE (user_id, resource_item_id),
    CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_favorite_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    INDEX idx_favorite_user (user_id),
    INDEX idx_favorite_resource (resource_item_id)
);

-- 13. Curated & Faculty Quiz Topics
CREATE TABLE IF NOT EXISTS quiz_topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_key VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    course_code VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL,
    description TEXT,
    difficulty VARCHAR(30) DEFAULT 'INTERMEDIATE',
    estimated_minutes INT DEFAULT 10,
    created_by_user_id BIGINT,
    created_by_name VARCHAR(150),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_topic_user FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_quiz_topic_dept (department),
    INDEX idx_quiz_topic_course (course_code)
);

-- 14. Quiz Question Items
CREATE TABLE IF NOT EXISTS quiz_question_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(500) NOT NULL,
    option_b VARCHAR(500) NOT NULL,
    option_c VARCHAR(500) NOT NULL,
    option_d VARCHAR(500) NOT NULL,
    correct_index INT NOT NULL DEFAULT 0,
    explanation TEXT,
    CONSTRAINT fk_quiz_question_topic FOREIGN KEY (topic_id) REFERENCES quiz_topics(id) ON DELETE CASCADE,
    INDEX idx_quiz_question_topic (topic_id)
);

-- 15. Student Quiz Topic Requests (for Faculty to Add Questions)
CREATE TABLE IF NOT EXISTS quiz_topic_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requester_id BIGINT NOT NULL,
    requester_name VARCHAR(100) NOT NULL,
    requester_email VARCHAR(120) NOT NULL,
    requester_roll_number VARCHAR(50),
    department VARCHAR(100) NOT NULL,
    topic_title VARCHAR(200) NOT NULL,
    course_code VARCHAR(50),
    student_questions TEXT,
    difficulty VARCHAR(30) DEFAULT 'INTERMEDIATE',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    faculty_notes TEXT,
    fulfilled_by_name VARCHAR(150),
    created_topic_id BIGINT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    INDEX idx_quiz_req_status (status),
    INDEX idx_quiz_req_dept (department)
);

