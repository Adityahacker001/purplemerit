-- Run against the existing application database, not a new database.
-- One active reset token per email/password user. Hash only, not the raw token.
CREATE TABLE IF NOT EXISTS auth_password_reset_tokens (
    user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
    expires_at DATETIME(6) NOT NULL,
    requested_at DATETIME(6) NOT NULL,
    INDEX idx_auth_reset_expiry (expires_at)
) ENGINE=InnoDB;

-- Store session revocation timestamp separately so existing users table is untouched.
CREATE TABLE IF NOT EXISTS auth_password_reset_revocations (
    user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    revoke_before BIGINT UNSIGNED NOT NULL
) ENGINE=InnoDB;
