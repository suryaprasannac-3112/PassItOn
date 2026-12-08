-- PassItOn: Campus Resource Sharing & Peer Exchange Platform
-- PostgreSQL DDL Schema Definition (Production-grade)

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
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
    deletion_requested_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_department ON users(department);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 1b. Account Deletion Requests Table
CREATE TABLE IF NOT EXISTS account_deletion_requests (
    id BIGSERIAL PRIMARY KEY,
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
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMP WITHOUT TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_del_req_status ON account_deletion_requests(status);
CREATE INDEX IF NOT EXISTS idx_del_req_user ON account_deletion_requests(user_id);

-- 2. Resource Items Table
CREATE TABLE IF NOT EXISTS resource_items (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    course_code VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    listing_type VARCHAR(30) NOT NULL,
    condition_status VARCHAR(30) NOT NULL DEFAULT 'GOOD',
    price NUMERIC(10, 2),
    location VARCHAR(200),
    file_path VARCHAR(300),
    file_name VARCHAR(200),
    file_size BIGINT,
    uploader_id BIGINT NOT NULL,
    availability VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    download_count INT NOT NULL DEFAULT 0,
    average_rating DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    review_count INT NOT NULL DEFAULT 0,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    verified_by_id BIGINT,
    verified_at TIMESTAMP WITHOUT TIME ZONE,
    visibility VARCHAR(30) NOT NULL DEFAULT 'CAMPUS',
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_resource_uploader FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_resource_verifier FOREIGN KEY (verified_by_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_res_title ON resource_items(title);
CREATE INDEX IF NOT EXISTS idx_res_course_code ON resource_items(course_code);
CREATE INDEX IF NOT EXISTS idx_res_department ON resource_items(department);
CREATE INDEX IF NOT EXISTS idx_res_category ON resource_items(category);
CREATE INDEX IF NOT EXISTS idx_res_availability ON resource_items(availability);
CREATE INDEX IF NOT EXISTS idx_res_verification ON resource_items(verification_status);
CREATE INDEX IF NOT EXISTS idx_res_visibility ON resource_items(visibility);
CREATE INDEX IF NOT EXISTS idx_res_is_deleted ON resource_items(is_deleted);

-- 3. Resource Images Table
CREATE TABLE IF NOT EXISTS resource_images (
    id BIGSERIAL PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    image_url VARCHAR(300) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_size BIGINT,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_img_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_img_resource_id ON resource_images(resource_item_id);

-- 4. Wishlist Items Table
CREATE TABLE IF NOT EXISTS wishlist_items (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resource_id BIGINT NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_wishlist_user_resource UNIQUE (user_id, resource_id),
    CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_resource FOREIGN KEY (resource_id) REFERENCES resource_items(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_resource ON wishlist_items(resource_id);

-- 5. Exchange Proposals (Peer Material Exchanges with Return Tracking)
CREATE TABLE IF NOT EXISTS exchange_proposals (
    id BIGSERIAL PRIMARY KEY,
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
    qr_generated_at TIMESTAMP WITHOUT TIME ZONE,
    borrow_days INT NOT NULL DEFAULT 14,
    borrowed_at TIMESTAMP WITHOUT TIME ZONE,
    due_date TIMESTAMP WITHOUT TIME ZONE,
    returned_at TIMESTAMP WITHOUT TIME ZONE,
    owner_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    proposer_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    meeting_location VARCHAR(200),
    rejection_reason VARCHAR(250),
    cancellation_reason VARCHAR(250),
    accepted_at TIMESTAMP WITHOUT TIME ZONE,
    completed_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exchange_target FOREIGN KEY (target_item_id) REFERENCES resource_items(id) ON DELETE RESTRICT,
    CONSTRAINT fk_exchange_proposer FOREIGN KEY (proposer_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_exchange_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_exchange_target ON exchange_proposals(target_item_id);
CREATE INDEX IF NOT EXISTS idx_exchange_proposer ON exchange_proposals(proposer_id);
CREATE INDEX IF NOT EXISTS idx_exchange_owner ON exchange_proposals(owner_id);
CREATE INDEX IF NOT EXISTS idx_exchange_status ON exchange_proposals(status);
CREATE INDEX IF NOT EXISTS idx_exchange_due_date ON exchange_proposals(due_date);

-- 6. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_id BIGINT,
    related_entity_type VARCHAR(60),
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_notification_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notif_recipient ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notif_unread ON notifications(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notif_created ON notifications(created_at);

-- 7. Moderation Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id BIGSERIAL PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_user_id BIGINT,
    reported_resource_id BIGINT,
    reason VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    resolved_by_id BIGINT,
    resolved_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_report_user FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_report_resource FOREIGN KEY (reported_resource_id) REFERENCES resource_items(id) ON DELETE SET NULL,
    CONSTRAINT fk_report_resolver FOREIGN KEY (resolved_by_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_report_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_report_reporter ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_report_resource ON reports(reported_resource_id);
CREATE INDEX IF NOT EXISTS idx_report_user ON reports(reported_user_id);

-- 8. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id BIGINT,
    metadata VARCHAR(2000),
    timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);

-- 9. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    rating INT NOT NULL,
    comment VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_review_user_resource UNIQUE (user_id, resource_item_id),
    CONSTRAINT fk_review_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. Discussion Comments Table
CREATE TABLE IF NOT EXISTS discussion_comments (
    id BIGSERIAL PRIMARY KEY,
    resource_item_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    parent_comment_id BIGINT,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_comment_resource FOREIGN KEY (resource_item_id) REFERENCES resource_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);
