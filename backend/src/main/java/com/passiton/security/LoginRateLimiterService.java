package com.passiton.security;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginRateLimiterService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCK_DURATION_SECONDS = 15 * 60; // 15 minutes lockout

    private static class Attempt {
        int count;
        Instant firstFailedAt;
        Instant lockedUntil;

        Attempt(Instant now) {
            this.count = 1;
            this.firstFailedAt = now;
            this.lockedUntil = null;
        }
    }

    private final Map<String, Attempt> attemptsMap = new ConcurrentHashMap<>();

    public boolean isBlocked(String key) {
        if (key == null) return false;
        String normalizedKey = key.trim().toLowerCase();
        Attempt attempt = attemptsMap.get(normalizedKey);
        if (attempt == null) return false;

        Instant now = Instant.now();
        if (attempt.lockedUntil != null) {
            if (now.isBefore(attempt.lockedUntil)) {
                return true;
            } else {
                // Lock has expired
                attemptsMap.remove(normalizedKey);
                return false;
            }
        }
        return false;
    }

    public void loginFailed(String key) {
        if (key == null) return;
        String normalizedKey = key.trim().toLowerCase();
        Instant now = Instant.now();

        attemptsMap.compute(normalizedKey, (k, attempt) -> {
            if (attempt == null) {
                return new Attempt(now);
            }

            // If window exceeded without lockout, reset
            if (attempt.firstFailedAt.plusSeconds(LOCK_DURATION_SECONDS).isBefore(now)) {
                attempt.count = 1;
                attempt.firstFailedAt = now;
                attempt.lockedUntil = null;
                return attempt;
            }

            attempt.count++;
            if (attempt.count >= MAX_ATTEMPTS) {
                attempt.lockedUntil = now.plusSeconds(LOCK_DURATION_SECONDS);
            }
            return attempt;
        });
    }

    public void loginSucceeded(String key) {
        if (key == null) return;
        attemptsMap.remove(key.trim().toLowerCase());
    }

    public long getRemainingLockMinutes(String key) {
        if (key == null) return 0;
        Attempt attempt = attemptsMap.get(key.trim().toLowerCase());
        if (attempt == null || attempt.lockedUntil == null) return 0;
        long seconds = java.time.Duration.between(Instant.now(), attempt.lockedUntil).getSeconds();
        return Math.max(1, (seconds + 59) / 60);
    }
}
