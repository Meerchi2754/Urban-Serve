-- =============================================================================
--  UrbanServe — Complete PostgreSQL Database Schema
--  Next-Generation Service Booking Platform
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- for full-text search

-- =============================================================================
--  ENUMS
-- =============================================================================

CREATE TYPE user_role         AS ENUM ('consumer', 'provider', 'sub_admin', 'admin');
CREATE TYPE user_status       AS ENUM ('active', 'inactive', 'suspended', 'pending_verification');
CREATE TYPE skill_level       AS ENUM ('bronze', 'silver', 'gold', 'platinum', 'diamond');
CREATE TYPE service_status    AS ENUM ('draft', 'pending_review', 'active', 'inactive', 'rejected', 'deleted');
CREATE TYPE pricing_type      AS ENUM ('fixed', 'hourly', 'per_sqft', 'custom');
CREATE TYPE booking_status    AS ENUM ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed', 'refunded');
CREATE TYPE payment_status    AS ENUM ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
CREATE TYPE payment_method    AS ENUM ('card', 'upi', 'net_banking', 'wallet', 'cash_on_service', 'bnpl');
CREATE TYPE payment_gateway   AS ENUM ('razorpay', 'stripe', 'paytm', 'paypal', 'custom');
CREATE TYPE quality_verdict   AS ENUM ('excellent', 'good', 'acceptable', 'needs_improvement');
CREATE TYPE refund_reason     AS ENUM ('quality_issue', 'provider_no_show', 'cancelled_by_provider', 'admin_decision', 'auto_quality_trigger');
CREATE TYPE dispute_status    AS ENUM ('open', 'under_review', 'resolved', 'escalated');
CREATE TYPE dispute_source    AS ENUM ('quality_audit', 'customer_report', 'provider_report', 'payment_issue', 'no_show');
CREATE TYPE resolution_type   AS ENUM ('full_refund', 'partial_refund', 'rework_service', 'dismiss', 'provider_compensation');
CREATE TYPE notif_type        AS ENUM ('booking_confirmed', 'booking_cancelled', 'service_completed', 'review_request', 'payment_received', 'refund_processed', 'skill_level_up', 'achievement_unlocked', 'service_approved', 'service_rejected', 'reminder', 'system');
CREATE TYPE ticket_status     AS ENUM ('open', 'in_progress', 'resolved', 'closed');
CREATE TYPE message_status    AS ENUM ('new', 'read', 'replied', 'resolved');
CREATE TYPE urgency_level     AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE withdrawal_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE withdrawal_method AS ENUM ('bank_transfer', 'upi');
CREATE TYPE achievement_type  AS ENUM (
    'first_service', 'services_10', 'services_50', 'services_100', 'services_500',
    'five_star_10', 'five_star_50', 'consistent_rating_3months', 'perfect_month',
    'category_master', 'multi_talented', 'niche_expert',
    'zero_cancellations_30d', 'acceptance_rate_95', 'on_time_streak_10',
    'repeat_customers_10', 'repeat_customers_50', 'perfect_completion_100'
);
CREATE TYPE cancellation_policy AS ENUM ('flexible', 'moderate', 'strict');
CREATE TYPE service_area_type   AS ENUM ('radius', 'city_list');
CREATE TYPE log_action          AS ENUM ('create', 'update', 'delete', 'login', 'logout', 'suspend', 'activate', 'approve', 'reject', 'refund', 'withdraw');
CREATE TYPE loyalty_tier        AS ENUM ('bronze', 'silver', 'gold');
CREATE TYPE size_option         AS ENUM ('small', 'medium', 'large', 'extra_large');
CREATE TYPE outcome_level       AS ENUM ('quick_refresh', 'standard_clean', 'deep_hygiene');

-- =============================================================================
--  1. USERS
-- =============================================================================

CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name                VARCHAR(100)    NOT NULL,
    email               VARCHAR(255)    NOT NULL UNIQUE,
    phone               VARCHAR(20)     NOT NULL UNIQUE,
    password_hash       VARCHAR(255)    NOT NULL,
    role                user_role       NOT NULL DEFAULT 'consumer',
    status              user_status     NOT NULL DEFAULT 'pending_verification',
    profile_photo_url   TEXT,
    date_of_birth       DATE,
    gender              VARCHAR(20),
    preferred_language  VARCHAR(10)     DEFAULT 'en',
    email_verified      BOOLEAN         NOT NULL DEFAULT FALSE,
    phone_verified      BOOLEAN         NOT NULL DEFAULT FALSE,
    two_fa_enabled      BOOLEAN         NOT NULL DEFAULT FALSE,
    two_fa_secret       VARCHAR(100),
    last_login_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  2. USER ADDRESSES
-- =============================================================================

CREATE TABLE user_addresses (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label           VARCHAR(50)     DEFAULT 'home',   -- home / work / other
    address_line    VARCHAR(255),
    city            VARCHAR(100)    NOT NULL,
    state           VARCHAR(100)    NOT NULL,
    pincode         VARCHAR(10)     NOT NULL,
    latitude        DECIMAL(10, 8),
    longitude       DECIMAL(11, 8),
    is_primary      BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  3. USER SESSIONS
-- =============================================================================

CREATE TABLE user_sessions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255)    NOT NULL UNIQUE,
    device_type     VARCHAR(50),    -- mobile / desktop / tablet
    device_name     VARCHAR(100),   -- iPhone 14 / Chrome on Windows
    browser         VARCHAR(100),
    ip_address      INET,
    location_city   VARCHAR(100),
    location_country VARCHAR(100),
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    expires_at      TIMESTAMPTZ     NOT NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  4. OTP VERIFICATIONS
-- =============================================================================

CREATE TABLE otp_verifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID            REFERENCES users(id) ON DELETE CASCADE,
    identifier  VARCHAR(255)    NOT NULL,  -- email or phone
    otp_hash    VARCHAR(255)    NOT NULL,
    purpose     VARCHAR(50)     NOT NULL,  -- email_verify / phone_verify / password_reset / login_2fa
    expires_at  TIMESTAMPTZ     NOT NULL,
    used        BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  5. CATEGORIES
-- =============================================================================

CREATE TABLE categories (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100)    NOT NULL,
    slug            VARCHAR(100)    NOT NULL UNIQUE,
    parent_id       UUID            REFERENCES categories(id) ON DELETE SET NULL,
    icon_url        TEXT,
    description     TEXT,
    sort_order      INTEGER         DEFAULT 0,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  6. PROVIDER PROFILES
-- =============================================================================

CREATE TABLE provider_profiles (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID            NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    headline                VARCHAR(200),
    bio                     TEXT,
    years_experience        INTEGER         DEFAULT 0,
    skill_level             skill_level     NOT NULL DEFAULT 'bronze',
    confidence_score        DECIMAL(5, 2)   NOT NULL DEFAULT 0.00,  -- 0–100
    commission_rate         DECIMAL(5, 2)   NOT NULL DEFAULT 15.00, -- %
    total_completed         INTEGER         NOT NULL DEFAULT 0,
    total_earnings          DECIMAL(12, 2)  NOT NULL DEFAULT 0.00,
    available_balance       DECIMAL(12, 2)  NOT NULL DEFAULT 0.00,
    acceptance_rate         DECIMAL(5, 2)   DEFAULT 0.00,
    completion_rate         DECIMAL(5, 2)   DEFAULT 0.00,
    avg_rating              DECIMAL(3, 2)   DEFAULT 0.00,
    response_time_hours     DECIMAL(5, 2)   DEFAULT 0.00,
    languages_spoken        TEXT[]          DEFAULT '{}',
    is_on_vacation          BOOLEAN         NOT NULL DEFAULT FALSE,
    vacation_from           DATE,
    vacation_to             DATE,
    account_manager_id      UUID            REFERENCES users(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  7. PROVIDER BANK DETAILS
-- =============================================================================

CREATE TABLE provider_bank_details (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id         UUID            NOT NULL UNIQUE REFERENCES provider_profiles(id) ON DELETE CASCADE,
    account_holder_name VARCHAR(150)    NOT NULL,
    account_number_enc  TEXT            NOT NULL,  -- AES-256 encrypted
    ifsc_code           VARCHAR(20)     NOT NULL,
    bank_name           VARCHAR(100),
    upi_id              VARCHAR(100),
    is_verified         BOOLEAN         NOT NULL DEFAULT FALSE,
    verified_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  8. PROVIDER CERTIFICATIONS
-- =============================================================================

CREATE TABLE provider_certifications (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id         UUID            NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    cert_name           VARCHAR(200)    NOT NULL,
    issuing_org         VARCHAR(200),
    issued_date         DATE,
    expiry_date         DATE,
    document_url        TEXT,
    is_verified         BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  9. PROVIDER EXPERTISE (categories a provider works in)
-- =============================================================================

CREATE TABLE provider_expertise (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id     UUID    NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    category_id     UUID    NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(provider_id, category_id)
);

-- =============================================================================
--  10. PROVIDER AVAILABILITY
-- =============================================================================

CREATE TABLE provider_availability (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id     UUID        NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    day_of_week     SMALLINT    NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sun
    start_time      TIME        NOT NULL,
    end_time        TIME        NOT NULL,
    is_available    BOOLEAN     NOT NULL DEFAULT TRUE,
    UNIQUE(provider_id, day_of_week)
);

-- =============================================================================
--  11. PROVIDER GALLERY
-- =============================================================================

CREATE TABLE provider_gallery (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id     UUID            NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    image_url       TEXT            NOT NULL,
    caption         VARCHAR(255),
    service_tag     VARCHAR(100),
    sort_order      INTEGER         DEFAULT 0,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  12. SERVICES
-- =============================================================================

CREATE TABLE services (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id         UUID                NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    category_id         UUID                NOT NULL REFERENCES categories(id),
    name                VARCHAR(200)        NOT NULL,
    slug                VARCHAR(250)        NOT NULL UNIQUE,
    description         TEXT                NOT NULL,
    whats_included      TEXT[],
    whats_excluded      TEXT[],
    base_price          DECIMAL(10, 2)      NOT NULL,
    pricing_type        pricing_type        NOT NULL DEFAULT 'fixed',
    minimum_charge      DECIMAL(10, 2),
    status              service_status      NOT NULL DEFAULT 'pending_review',
    primary_image_url   TEXT,
    image_urls          TEXT[]              DEFAULT '{}',
    service_area_type   service_area_type   DEFAULT 'radius',
    service_radius_km   INTEGER             DEFAULT 10,
    service_cities      TEXT[]              DEFAULT '{}',
    extra_charge_per_km DECIMAL(8, 2)       DEFAULT 0,
    advance_booking_days INTEGER            DEFAULT 1,
    buffer_time_mins    INTEGER             DEFAULT 60,
    max_bookings_per_day INTEGER,
    cancellation_policy cancellation_policy NOT NULL DEFAULT 'moderate',
    equipment_provided  BOOLEAN             NOT NULL DEFAULT TRUE,
    -- dynamic pricing config
    enable_dynamic_price BOOLEAN            NOT NULL DEFAULT FALSE,
    peak_hour_surcharge DECIMAL(5, 2)       DEFAULT 0,     -- % extra
    weekend_surcharge   DECIMAL(5, 2)       DEFAULT 0,
    urgent_surcharge    DECIMAL(5, 2)       DEFAULT 0,
    -- stats (denormalised for performance)
    total_bookings      INTEGER             NOT NULL DEFAULT 0,
    avg_rating          DECIMAL(3, 2)       DEFAULT 0.00,
    total_revenue       DECIMAL(12, 2)      NOT NULL DEFAULT 0.00,
    -- moderation
    rejection_reason    TEXT,
    reviewed_by         UUID                REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  13. SERVICE TIME SLOTS
-- =============================================================================

CREATE TABLE service_time_slots (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id      UUID        NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    day_of_week     SMALLINT    NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    slot_label      VARCHAR(50) NOT NULL,  -- Morning / Afternoon / Evening
    start_time      TIME        NOT NULL,
    end_time        TIME        NOT NULL,
    is_available    BOOLEAN     NOT NULL DEFAULT TRUE
);

-- =============================================================================
--  14. BOOKINGS
-- =============================================================================

CREATE TABLE bookings (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_ref         VARCHAR(20)     NOT NULL UNIQUE,  -- human-readable BO-20240315-001
    consumer_id         UUID            NOT NULL REFERENCES users(id),
    provider_id         UUID            NOT NULL REFERENCES provider_profiles(id),
    service_id          UUID            NOT NULL REFERENCES services(id),
    status              booking_status  NOT NULL DEFAULT 'pending',
    service_date        DATE            NOT NULL,
    service_time_slot   VARCHAR(50),
    service_start_time  TIME,
    estimated_duration  INTEGER,        -- minutes
    -- location
    service_address     TEXT            NOT NULL,
    service_city        VARCHAR(100)    NOT NULL,
    service_latitude    DECIMAL(10, 8),
    service_longitude   DECIMAL(11, 8),
    -- smart service brief
    brief_space_size    size_option,
    brief_requirements  TEXT[]          DEFAULT '{}',
    brief_last_service  VARCHAR(50),
    brief_outcome_level outcome_level,
    brief_is_urgent     BOOLEAN         NOT NULL DEFAULT FALSE,
    brief_notes         TEXT,
    -- pricing
    base_amount         DECIMAL(10, 2)  NOT NULL,
    size_adjustment     DECIMAL(10, 2)  DEFAULT 0,
    requirements_fee    DECIMAL(10, 2)  DEFAULT 0,
    urgency_fee         DECIMAL(10, 2)  DEFAULT 0,
    demand_factor_fee   DECIMAL(10, 2)  DEFAULT 0,
    time_factor_fee     DECIMAL(10, 2)  DEFAULT 0,
    platform_fee        DECIMAL(10, 2)  DEFAULT 0,
    discount_amount     DECIMAL(10, 2)  DEFAULT 0,
    total_amount        DECIMAL(10, 2)  NOT NULL,
    -- payment
    payment_status      payment_status  NOT NULL DEFAULT 'pending',
    payment_method      payment_method,
    -- completion
    completion_photos   TEXT[]          DEFAULT '{}',
    completion_notes    TEXT,
    completed_at        TIMESTAMPTZ,
    -- cancellation
    cancelled_by        UUID            REFERENCES users(id),
    cancellation_reason TEXT,
    cancelled_at        TIMESTAMPTZ,
    -- special instructions
    special_instructions TEXT,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  15. PAYMENTS
-- =============================================================================

CREATE TABLE payments (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id          UUID            NOT NULL REFERENCES bookings(id),
    gateway             payment_gateway NOT NULL,
    gateway_order_id    VARCHAR(200),   -- gateway's order ID
    gateway_payment_id  VARCHAR(200),   -- gateway's payment ID
    gateway_signature   TEXT,
    amount              DECIMAL(10, 2)  NOT NULL,
    currency            VARCHAR(10)     NOT NULL DEFAULT 'INR',
    method              payment_method  NOT NULL,
    status              payment_status  NOT NULL DEFAULT 'pending',
    gateway_response    JSONB,          -- raw gateway response
    failure_reason      TEXT,
    is_test_mode        BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  16. REFUNDS
-- =============================================================================

CREATE TABLE refunds (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id          UUID            NOT NULL REFERENCES payments(id),
    booking_id          UUID            NOT NULL REFERENCES bookings(id),
    amount              DECIMAL(10, 2)  NOT NULL,
    reason              refund_reason   NOT NULL,
    reason_note         TEXT,
    initiated_by        UUID            REFERENCES users(id),  -- admin / system
    gateway_refund_id   VARCHAR(200),
    status              payment_status  NOT NULL DEFAULT 'pending',
    processed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  17. PROVIDER EARNINGS
-- =============================================================================

CREATE TABLE provider_earnings (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id         UUID            NOT NULL REFERENCES provider_profiles(id),
    booking_id          UUID            NOT NULL UNIQUE REFERENCES bookings(id),
    gross_amount        DECIMAL(10, 2)  NOT NULL,
    commission_rate     DECIMAL(5, 2)   NOT NULL,
    commission_amount   DECIMAL(10, 2)  NOT NULL,
    net_amount          DECIMAL(10, 2)  NOT NULL,
    bonus_amount        DECIMAL(10, 2)  NOT NULL DEFAULT 0,
    status              VARCHAR(20)     NOT NULL DEFAULT 'pending',  -- pending / available / withdrawn
    available_at        TIMESTAMPTZ,    -- T+1 after service completion
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  18. WITHDRAWALS
-- =============================================================================

CREATE TABLE withdrawals (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id         UUID                NOT NULL REFERENCES provider_profiles(id),
    amount              DECIMAL(10, 2)      NOT NULL,
    method              withdrawal_method   NOT NULL,
    bank_detail_id      UUID                REFERENCES provider_bank_details(id),
    upi_id              VARCHAR(100),
    status              withdrawal_status   NOT NULL DEFAULT 'pending',
    transaction_ref     VARCHAR(200),
    failure_reason      TEXT,
    processed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  19. QUALITY AUDITS
-- =============================================================================

CREATE TABLE quality_audits (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id          UUID            NOT NULL UNIQUE REFERENCES bookings(id),
    consumer_id         UUID            NOT NULL REFERENCES users(id),
    provider_id         UUID            NOT NULL REFERENCES provider_profiles(id),
    -- checkpoint scores (1–5)
    score_cleanliness   SMALLINT        CHECK (score_cleanliness BETWEEN 1 AND 5),
    score_timeliness    SMALLINT        CHECK (score_timeliness BETWEEN 1 AND 5),
    score_professionalism SMALLINT      CHECK (score_professionalism BETWEEN 1 AND 5),
    score_completeness  SMALLINT        CHECK (score_completeness BETWEEN 1 AND 5),
    overall_rating      SMALLINT        NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    quality_score       DECIMAL(5, 2),  -- avg of checkpoints (auto-calculated)
    verdict             quality_verdict,
    review_text         TEXT,
    before_photos       TEXT[]          DEFAULT '{}',
    after_photos        TEXT[]          DEFAULT '{}',
    -- issue reporting
    has_issue           BOOLEAN         NOT NULL DEFAULT FALSE,
    issue_category      VARCHAR(50),    -- quality / damage / behavior / incomplete
    issue_description   TEXT,
    issue_photos        TEXT[]          DEFAULT '{}',
    -- auto action taken
    auto_refund_pct     DECIMAL(5, 2)   DEFAULT 0,   -- 0 / 25 / 50 / 75 / 100
    rework_requested    BOOLEAN         NOT NULL DEFAULT FALSE,
    submitted_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  20. REVIEWS
-- =============================================================================

CREATE TABLE reviews (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id          UUID            NOT NULL UNIQUE REFERENCES bookings(id),
    consumer_id         UUID            NOT NULL REFERENCES users(id),
    provider_id         UUID            NOT NULL REFERENCES provider_profiles(id),
    service_id          UUID            NOT NULL REFERENCES services(id),
    rating              SMALLINT        NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text         TEXT,
    photos              TEXT[]          DEFAULT '{}',
    provider_response   TEXT,
    provider_replied_at TIMESTAMPTZ,
    helpful_count       INTEGER         NOT NULL DEFAULT 0,
    is_flagged          BOOLEAN         NOT NULL DEFAULT FALSE,
    flag_reason         TEXT,
    flag_resolved       BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  21. DISPUTES
-- =============================================================================

CREATE TABLE disputes (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id          UUID            NOT NULL REFERENCES bookings(id),
    audit_id            UUID            REFERENCES quality_audits(id),
    source              dispute_source  NOT NULL,
    raised_by           UUID            NOT NULL REFERENCES users(id),
    status              dispute_status  NOT NULL DEFAULT 'open',
    severity            urgency_level   NOT NULL DEFAULT 'medium',
    -- customer side
    customer_complaint  TEXT,
    customer_photos     TEXT[]          DEFAULT '{}',
    -- provider side
    provider_response   TEXT,
    provider_photos     TEXT[]          DEFAULT '{}',
    -- resolution
    resolution_type     resolution_type,
    resolution_notes    TEXT,
    refund_amount       DECIMAL(10, 2),
    resolved_by         UUID            REFERENCES users(id),
    resolved_at         TIMESTAMPTZ,
    -- escalation
    escalated_to        UUID            REFERENCES users(id),
    escalated_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  22. CONFIDENCE SCORE SNAPSHOTS
-- =============================================================================

CREATE TABLE confidence_score_history (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id             UUID            NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    score                   DECIMAL(5, 2)   NOT NULL,
    -- factor breakdown
    factor_completion_rate  DECIMAL(5, 2),
    factor_cancellation     DECIMAL(5, 2),
    factor_rating_consistency DECIMAL(5, 2),
    factor_skill_relevance  DECIMAL(5, 2),
    factor_recency          DECIMAL(5, 2),
    factor_geo_proximity    DECIMAL(5, 2),
    factor_complaint_resolution DECIMAL(5, 2),
    trigger_event           VARCHAR(100),   -- 'booking_completed' / 'booking_cancelled' / 'review_received' etc.
    triggered_by_booking    UUID            REFERENCES bookings(id),
    recorded_at             TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  23. ACHIEVEMENTS
-- =============================================================================

CREATE TABLE achievements (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id     UUID                NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    type            achievement_type    NOT NULL,
    progress        INTEGER             NOT NULL DEFAULT 0,
    target          INTEGER             NOT NULL DEFAULT 1,
    is_unlocked     BOOLEAN             NOT NULL DEFAULT FALSE,
    unlocked_at     TIMESTAMPTZ,
    bonus_paid      DECIMAL(8, 2)       DEFAULT 0,
    UNIQUE(provider_id, type)
);

-- =============================================================================
--  24. SERVICE REMINDERS (Predictive)
-- =============================================================================

CREATE TABLE service_reminders (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consumer_id             UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id             UUID            NOT NULL REFERENCES categories(id),
    last_service_date       DATE,
    last_booking_id         UUID            REFERENCES bookings(id),
    recommended_next_date   DATE,
    urgency                 urgency_level   NOT NULL DEFAULT 'low',
    reason                  TEXT,           -- "Based on pet usage (2 dogs)..."
    is_dismissed            BOOLEAN         NOT NULL DEFAULT FALSE,
    notif_sent              BOOLEAN         NOT NULL DEFAULT FALSE,
    notif_sent_at           TIMESTAMPTZ,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  25. NOTIFICATIONS
-- =============================================================================

CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            notif_type      NOT NULL,
    title           VARCHAR(200)    NOT NULL,
    message         TEXT            NOT NULL,
    is_read         BOOLEAN         NOT NULL DEFAULT FALSE,
    action_url      TEXT,
    metadata        JSONB,          -- {booking_id, service_id, provider_id, ...}
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  26. CONTACT MESSAGES
-- =============================================================================

CREATE TABLE contact_messages (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100)    NOT NULL,
    email           VARCHAR(255)    NOT NULL,
    phone           VARCHAR(20),
    subject         VARCHAR(200)    NOT NULL,
    message         TEXT            NOT NULL,
    status          message_status  NOT NULL DEFAULT 'new',
    replied_by      UUID            REFERENCES users(id),
    reply_text      TEXT,
    internal_notes  TEXT,
    replied_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  27. SUPPORT TICKETS
-- =============================================================================

CREATE TABLE support_tickets (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_ref      VARCHAR(20)     NOT NULL UNIQUE,
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject         VARCHAR(200)    NOT NULL,
    category        VARCHAR(100)    NOT NULL,  -- booking / payment / technical / other
    description     TEXT            NOT NULL,
    file_urls       TEXT[]          DEFAULT '{}',
    status          ticket_status   NOT NULL DEFAULT 'open',
    assigned_to     UUID            REFERENCES users(id),
    resolved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE support_ticket_replies (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id   UUID    NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    user_id     UUID    NOT NULL REFERENCES users(id),
    message     TEXT    NOT NULL,
    file_urls   TEXT[]  DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  28. REFERRALS
-- =============================================================================

CREATE TABLE referrals (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    referrer_id         UUID            NOT NULL REFERENCES users(id),
    referred_id         UUID            REFERENCES users(id),
    referral_code       VARCHAR(20)     NOT NULL UNIQUE,
    referrer_credit     DECIMAL(8, 2)   NOT NULL DEFAULT 200.00,
    referred_credit     DECIMAL(8, 2)   NOT NULL DEFAULT 200.00,
    status              VARCHAR(30)     NOT NULL DEFAULT 'pending',  -- pending / signed_up / completed / expired
    qualifying_booking  UUID            REFERENCES bookings(id),
    credits_issued_at   TIMESTAMPTZ,
    expires_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  29. LOYALTY POINTS
-- =============================================================================

CREATE TABLE loyalty_points (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    points          INTEGER         NOT NULL,   -- positive = earned, negative = redeemed
    action          VARCHAR(100)    NOT NULL,   -- booking_completed / review_written / audit_submitted / referral / redemption
    booking_id      UUID            REFERENCES bookings(id),
    description     TEXT,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE loyalty_summary (
    user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_points    INTEGER         NOT NULL DEFAULT 0,
    tier            loyalty_tier    NOT NULL DEFAULT 'bronze',
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  30. PROMOTIONS & COUPONS
-- =============================================================================

CREATE TABLE promotions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                VARCHAR(50)     UNIQUE,
    title               VARCHAR(200)    NOT NULL,
    description         TEXT,
    discount_type       VARCHAR(20)     NOT NULL,   -- percentage / flat
    discount_value      DECIMAL(10, 2)  NOT NULL,
    minimum_order       DECIMAL(10, 2)  DEFAULT 0,
    maximum_discount    DECIMAL(10, 2),
    applicable_roles    user_role[]     DEFAULT '{}',   -- empty = all
    applicable_categories UUID[]        DEFAULT '{}',   -- empty = all
    usage_limit         INTEGER,
    usage_count         INTEGER         NOT NULL DEFAULT 0,
    per_user_limit      INTEGER         DEFAULT 1,
    is_active           BOOLEAN         NOT NULL DEFAULT TRUE,
    valid_from          TIMESTAMPTZ,
    valid_until         TIMESTAMPTZ,
    created_by          UUID            REFERENCES users(id),
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE promotion_usages (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promotion_id    UUID    NOT NULL REFERENCES promotions(id),
    user_id         UUID    NOT NULL REFERENCES users(id),
    booking_id      UUID    NOT NULL REFERENCES bookings(id),
    discount_applied DECIMAL(10, 2) NOT NULL,
    used_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  31. PLATFORM SETTINGS
-- =============================================================================

CREATE TABLE platform_settings (
    key             VARCHAR(100) PRIMARY KEY,
    value           TEXT         NOT NULL,
    data_type       VARCHAR(20)  NOT NULL DEFAULT 'string',  -- string / integer / decimal / boolean / json
    category        VARCHAR(50)  NOT NULL,   -- general / commission / security / payment / notification
    description     TEXT,
    updated_by      UUID         REFERENCES users(id),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Seed default settings
INSERT INTO platform_settings (key, value, data_type, category, description) VALUES
('platform_name',              'UrbanServe',   'string',  'general',      'Platform display name'),
('default_currency',           'INR',          'string',  'general',      'Default currency code'),
('default_timezone',           'Asia/Kolkata', 'string',  'general',      'Default timezone'),
('min_service_price',          '100',          'decimal', 'general',      'Minimum allowed service price'),
('max_service_price',          '50000',        'decimal', 'general',      'Maximum allowed service price'),
('default_service_radius_km',  '10',           'integer', 'general',      'Default service area radius'),
('advance_booking_days',       '30',           'integer', 'general',      'Max days in advance booking allowed'),
('commission_bronze',          '15',           'decimal', 'commission',   'Commission % for Bronze providers'),
('commission_silver',          '12',           'decimal', 'commission',   'Commission % for Silver providers'),
('commission_gold',            '10',           'decimal', 'commission',   'Commission % for Gold providers'),
('commission_platinum',        '8',            'decimal', 'commission',   'Commission % for Platinum providers'),
('commission_diamond',         '6',            'decimal', 'commission',   'Commission % for Diamond providers'),
('peak_hour_surcharge',        '20',           'decimal', 'commission',   'Peak hour price increase %'),
('weekend_surcharge',          '15',           'decimal', 'commission',   'Weekend price increase %'),
('urgent_booking_surcharge',   '30',           'decimal', 'commission',   'Urgent (<24hr) booking surcharge %'),
('cancellation_fee_lt24h',     '200',          'decimal', 'general',      'Cancellation fee if < 24 hrs'),
('auto_refund_50pct_threshold','2.0',          'decimal', 'payment',      'Quality score threshold for 50% auto-refund'),
('auto_refund_75pct_threshold','1.5',          'decimal', 'payment',      'Quality score threshold for 75% auto-refund'),
('auto_refund_100pct_threshold','1.0',         'decimal', 'payment',      'Quality score threshold for 100% auto-refund'),
('min_withdrawal_amount',      '500',          'decimal', 'payment',      'Minimum withdrawal amount for providers'),
('withdrawal_processing_days', '3',            'integer', 'payment',      'Business days to process withdrawal'),
('session_timeout_mins',       '30',           'integer', 'security',     'Inactivity session timeout in minutes'),
('max_failed_login_attempts',  '5',            'integer', 'security',     'Max failed logins before lockout'),
('lockout_duration_mins',      '30',           'integer', 'security',     'Account lockout duration in minutes'),
('max_concurrent_sessions',    '3',            'integer', 'security',     'Max active sessions per user'),
('password_min_length',        '8',            'integer', 'security',     'Minimum password length'),
('password_expiry_days',       '90',           'integer', 'security',     'Days before password must be changed'),
('gdpr_mode',                  'true',         'boolean', 'security',     'Enable GDPR compliance features'),
('audit_log_retention_days',   '365',          'integer', 'security',     'Days to retain audit logs'),
('payment_gateway',            'razorpay',     'string',  'payment',      'Active payment gateway'),
('test_mode',                  'false',        'boolean', 'payment',      'Payment gateway test mode');

-- =============================================================================
--  32. EMAIL TEMPLATES
-- =============================================================================

CREATE TABLE email_templates (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100)    NOT NULL UNIQUE,
    subject         VARCHAR(300)    NOT NULL,
    body_html       TEXT            NOT NULL,
    body_text       TEXT,
    available_vars  TEXT[]          DEFAULT '{}',  -- variable names without braces
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    updated_by      UUID            REFERENCES users(id),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  33. AUDIT LOGS
-- =============================================================================

CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            REFERENCES users(id) ON DELETE SET NULL,
    action          log_action      NOT NULL,
    entity_type     VARCHAR(50)     NOT NULL,   -- user / service / booking / payment / setting
    entity_id       UUID,
    old_values      JSONB,
    new_values      JSONB,
    description     TEXT,
    ip_address      INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  34. SCHEDULED REPORTS
-- =============================================================================

CREATE TABLE scheduled_reports (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_by      UUID            NOT NULL REFERENCES users(id),
    title           VARCHAR(200)    NOT NULL,
    frequency       VARCHAR(20)     NOT NULL,   -- daily / weekly / monthly / quarterly
    sections        TEXT[]          NOT NULL,   -- revenue / users / services / bookings / quality / financial
    recipients      TEXT[]          NOT NULL,
    format          VARCHAR(10)     NOT NULL DEFAULT 'pdf',  -- pdf / csv / excel
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    last_sent_at    TIMESTAMPTZ,
    next_send_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  35. REVIEW HELPFULNESS VOTES
-- =============================================================================

CREATE TABLE review_helpful_votes (
    review_id   UUID    NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    user_id     UUID    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    voted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (review_id, user_id)
);

-- =============================================================================
--  36. PROVIDER LEADERBOARD SNAPSHOTS (monthly)
-- =============================================================================

CREATE TABLE leaderboard_snapshots (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id     UUID            NOT NULL REFERENCES provider_profiles(id),
    period_month    CHAR(7)         NOT NULL,  -- YYYY-MM
    total_bookings  INTEGER         NOT NULL DEFAULT 0,
    total_earnings  DECIMAL(12, 2)  NOT NULL DEFAULT 0,
    avg_rating      DECIMAL(3, 2)   DEFAULT 0,
    quality_score   DECIMAL(5, 2)   DEFAULT 0,
    five_star_count INTEGER         NOT NULL DEFAULT 0,
    rank_bookings   INTEGER,
    rank_earnings   INTEGER,
    rank_rating     INTEGER,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    UNIQUE(provider_id, period_month)
);

-- =============================================================================
--  INDEXES
-- =============================================================================

-- users
CREATE INDEX idx_users_email          ON users(email);
CREATE INDEX idx_users_phone          ON users(phone);
CREATE INDEX idx_users_role           ON users(role);
CREATE INDEX idx_users_status         ON users(status);
CREATE INDEX idx_users_created_at     ON users(created_at DESC);

-- sessions
CREATE INDEX idx_sessions_user_id     ON user_sessions(user_id);
CREATE INDEX idx_sessions_token       ON user_sessions(token_hash);
CREATE INDEX idx_sessions_active      ON user_sessions(user_id) WHERE is_active = TRUE;

-- provider_profiles
CREATE INDEX idx_provider_user        ON provider_profiles(user_id);
CREATE INDEX idx_provider_skill       ON provider_profiles(skill_level);
CREATE INDEX idx_provider_confidence  ON provider_profiles(confidence_score DESC);

-- categories
CREATE INDEX idx_categories_parent    ON categories(parent_id);
CREATE INDEX idx_categories_slug      ON categories(slug);

-- services
CREATE INDEX idx_services_provider    ON services(provider_id);
CREATE INDEX idx_services_category    ON services(category_id);
CREATE INDEX idx_services_status      ON services(status);
CREATE INDEX idx_services_price       ON services(base_price);
CREATE INDEX idx_services_rating      ON services(avg_rating DESC);
CREATE INDEX idx_services_created_at  ON services(created_at DESC);
CREATE INDEX idx_services_name_trgm   ON services USING GIN (name gin_trgm_ops);

-- bookings
CREATE INDEX idx_bookings_consumer    ON bookings(consumer_id);
CREATE INDEX idx_bookings_provider    ON bookings(provider_id);
CREATE INDEX idx_bookings_service     ON bookings(service_id);
CREATE INDEX idx_bookings_status      ON bookings(status);
CREATE INDEX idx_bookings_service_date ON bookings(service_date);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_created_at  ON bookings(created_at DESC);

-- payments
CREATE INDEX idx_payments_booking     ON payments(booking_id);
CREATE INDEX idx_payments_status      ON payments(status);
CREATE INDEX idx_payments_created_at  ON payments(created_at DESC);

-- quality_audits
CREATE INDEX idx_audits_booking       ON quality_audits(booking_id);
CREATE INDEX idx_audits_provider      ON quality_audits(provider_id);
CREATE INDEX idx_audits_verdict       ON quality_audits(verdict);

-- reviews
CREATE INDEX idx_reviews_service      ON reviews(service_id);
CREATE INDEX idx_reviews_provider     ON reviews(provider_id);
CREATE INDEX idx_reviews_consumer     ON reviews(consumer_id);
CREATE INDEX idx_reviews_rating       ON reviews(rating);

-- disputes
CREATE INDEX idx_disputes_booking     ON disputes(booking_id);
CREATE INDEX idx_disputes_status      ON disputes(status);
CREATE INDEX idx_disputes_severity    ON disputes(severity);

-- notifications
CREATE INDEX idx_notif_user           ON notifications(user_id);
CREATE INDEX idx_notif_unread         ON notifications(user_id) WHERE is_read = FALSE;
CREATE INDEX idx_notif_created_at     ON notifications(created_at DESC);

-- confidence_score_history
CREATE INDEX idx_score_history_provider ON confidence_score_history(provider_id);
CREATE INDEX idx_score_history_date     ON confidence_score_history(recorded_at DESC);

-- achievements
CREATE INDEX idx_achievements_provider ON achievements(provider_id);

-- audit_logs
CREATE INDEX idx_auditlog_user        ON audit_logs(user_id);
CREATE INDEX idx_auditlog_entity      ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_auditlog_created_at  ON audit_logs(created_at DESC);

-- service_reminders
CREATE INDEX idx_reminders_consumer   ON service_reminders(consumer_id);
CREATE INDEX idx_reminders_date       ON service_reminders(recommended_next_date);

-- loyalty_points
CREATE INDEX idx_loyalty_user         ON loyalty_points(user_id);

-- provider_earnings
CREATE INDEX idx_earnings_provider    ON provider_earnings(provider_id);
CREATE INDEX idx_earnings_status      ON provider_earnings(status);

-- =============================================================================
--  TRIGGERS — updated_at auto-update
-- =============================================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at              BEFORE UPDATE ON users               FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_provider_profiles_updated_at  BEFORE UPDATE ON provider_profiles   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_provider_bank_updated_at      BEFORE UPDATE ON provider_bank_details FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_services_updated_at           BEFORE UPDATE ON services             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_bookings_updated_at           BEFORE UPDATE ON bookings             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_payments_updated_at           BEFORE UPDATE ON payments             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_reviews_updated_at            BEFORE UPDATE ON reviews              FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_disputes_updated_at           BEFORE UPDATE ON disputes             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_support_tickets_updated_at    BEFORE UPDATE ON support_tickets      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_service_reminders_updated_at  BEFORE UPDATE ON service_reminders    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
--  TRIGGER — auto-calculate quality_score on audit insert/update
-- =============================================================================

CREATE OR REPLACE FUNCTION calc_quality_score()
RETURNS TRIGGER AS $$
DECLARE
    avg_score DECIMAL(5,2);
    v         quality_verdict;
BEGIN
    avg_score := (
        COALESCE(NEW.score_cleanliness, 0) +
        COALESCE(NEW.score_timeliness, 0) +
        COALESCE(NEW.score_professionalism, 0) +
        COALESCE(NEW.score_completeness, 0)
    )::DECIMAL / NULLIF(
        (CASE WHEN NEW.score_cleanliness     IS NOT NULL THEN 1 ELSE 0 END +
         CASE WHEN NEW.score_timeliness      IS NOT NULL THEN 1 ELSE 0 END +
         CASE WHEN NEW.score_professionalism IS NOT NULL THEN 1 ELSE 0 END +
         CASE WHEN NEW.score_completeness    IS NOT NULL THEN 1 ELSE 0 END), 0
    );

    NEW.quality_score := avg_score;

    -- verdict
    IF    avg_score >= 4.5 THEN v := 'excellent';
    ELSIF avg_score >= 3.5 THEN v := 'good';
    ELSIF avg_score >= 2.5 THEN v := 'acceptable';
    ELSE                        v := 'needs_improvement';
    END IF;
    NEW.verdict := v;

    -- auto-refund %
    IF    avg_score < 1.0 THEN NEW.auto_refund_pct := 100;
    ELSIF avg_score < 1.5 THEN NEW.auto_refund_pct := 75;
    ELSIF avg_score < 2.0 THEN NEW.auto_refund_pct := 50;
    ELSE                       NEW.auto_refund_pct := 0;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_calc_quality_score
BEFORE INSERT OR UPDATE ON quality_audits
FOR EACH ROW EXECUTE FUNCTION calc_quality_score();

-- =============================================================================
--  TRIGGER — update provider stats on booking complete
-- =============================================================================

CREATE OR REPLACE FUNCTION update_provider_stats_on_complete()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        UPDATE provider_profiles
        SET total_completed = total_completed + 1,
            updated_at      = NOW()
        WHERE id = NEW.provider_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_provider_stats_on_complete
AFTER UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION update_provider_stats_on_complete();

-- =============================================================================
--  TRIGGER — update service avg_rating & total_bookings on review insert
-- =============================================================================

CREATE OR REPLACE FUNCTION update_service_stats_on_review()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE services
    SET avg_rating = (
            SELECT AVG(rating)::DECIMAL(3,2) FROM reviews WHERE service_id = NEW.service_id
        ),
        total_bookings = total_bookings + 1
    WHERE id = NEW.service_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_service_stats_on_review
AFTER INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION update_service_stats_on_review();

-- =============================================================================
--  TRIGGER — update loyalty_summary on point insert
-- =============================================================================

CREATE OR REPLACE FUNCTION update_loyalty_summary()
RETURNS TRIGGER AS $$
DECLARE
    new_total INTEGER;
    new_tier  loyalty_tier;
BEGIN
    SELECT COALESCE(SUM(points), 0) INTO new_total
    FROM loyalty_points WHERE user_id = NEW.user_id;

    IF    new_total >= 2500 THEN new_tier := 'gold';
    ELSIF new_total >= 1000 THEN new_tier := 'silver';
    ELSE                         new_tier := 'bronze';
    END IF;

    INSERT INTO loyalty_summary (user_id, total_points, tier, updated_at)
    VALUES (NEW.user_id, new_total, new_tier, NOW())
    ON CONFLICT (user_id) DO UPDATE
    SET total_points = new_total,
        tier         = new_tier,
        updated_at   = NOW();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_loyalty_summary
AFTER INSERT ON loyalty_points
FOR EACH ROW EXECUTE FUNCTION update_loyalty_summary();

-- =============================================================================
--  VIEWS
-- =============================================================================

-- Active services with provider & category info (used by public listing)
CREATE VIEW v_active_services AS
SELECT
    s.id,
    s.name,
    s.slug,
    s.description,
    s.base_price,
    s.pricing_type,
    s.primary_image_url,
    s.image_urls,
    s.avg_rating,
    s.total_bookings,
    s.service_radius_km,
    s.service_cities,
    s.enable_dynamic_price,
    s.peak_hour_surcharge,
    s.weekend_surcharge,
    s.urgent_surcharge,
    -- category
    c.id    AS category_id,
    c.name  AS category_name,
    c.slug  AS category_slug,
    -- provider
    pp.id               AS provider_id,
    u.name              AS provider_name,
    u.profile_photo_url AS provider_photo,
    pp.confidence_score,
    pp.skill_level,
    pp.avg_rating       AS provider_avg_rating,
    pp.total_completed  AS provider_total_completed
FROM services s
JOIN categories        c  ON c.id  = s.category_id
JOIN provider_profiles pp ON pp.id = s.provider_id
JOIN users             u  ON u.id  = pp.user_id
WHERE s.status = 'active'
  AND pp.is_on_vacation = FALSE
  AND u.status = 'active';

-- Provider earnings summary
CREATE VIEW v_provider_earnings_summary AS
SELECT
    pe.provider_id,
    COUNT(*)                            AS total_transactions,
    SUM(pe.gross_amount)                AS total_gross,
    SUM(pe.commission_amount)           AS total_commission,
    SUM(pe.net_amount)                  AS total_net,
    SUM(pe.bonus_amount)                AS total_bonus,
    SUM(CASE WHEN pe.status = 'available'  THEN pe.net_amount ELSE 0 END) AS available_balance,
    SUM(CASE WHEN pe.status = 'withdrawn'  THEN pe.net_amount ELSE 0 END) AS total_withdrawn
FROM provider_earnings pe
GROUP BY pe.provider_id;

-- Admin platform metrics overview
CREATE VIEW v_platform_metrics AS
SELECT
    (SELECT COUNT(*) FROM users WHERE role = 'consumer')    AS total_consumers,
    (SELECT COUNT(*) FROM users WHERE role = 'provider')    AS total_providers,
    (SELECT COUNT(*) FROM services WHERE status = 'active') AS active_services,
    (SELECT COUNT(*) FROM services WHERE status = 'pending_review') AS pending_services,
    (SELECT COUNT(*) FROM bookings)                         AS total_bookings,
    (SELECT COUNT(*) FROM bookings WHERE status = 'completed') AS completed_bookings,
    (SELECT COUNT(*) FROM bookings WHERE status = 'disputed') AS disputed_bookings,
    (SELECT COALESCE(SUM(total_amount),0) FROM bookings WHERE payment_status = 'paid') AS total_gmv,
    (SELECT COALESCE(SUM(commission_amount),0) FROM provider_earnings)  AS total_commission;

-- =============================================================================
--  END OF SCHEMA
-- =============================================================================
