package com.passiton.service;

import com.passiton.model.ResourceCategory;
import com.passiton.model.ResourceItem;
import com.passiton.model.User;
import com.passiton.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrustScoreService {

    public static final int HARDWARE_MIN_TRUST_THRESHOLD = 75;
    public static final int ON_TIME_RETURN_BONUS = 5;
    public static final int OVERDUE_RETURN_PENALTY = 15;
    public static final int DAMAGE_PENALTY = 25;
    public static final int EXCHANGE_COMPLETION_BONUS = 5;
    public static final int MAX_TRUST_SCORE = 100;
    public static final int MIN_TRUST_SCORE = 10;

    private final UserRepository userRepository;

    public TrustScoreService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public boolean canBorrowResource(User borrower, ResourceItem item) {
        if (item.getCategory() == ResourceCategory.LAB_HARDWARE) {
            return borrower.getTrustScore() >= HARDWARE_MIN_TRUST_THRESHOLD;
        }
        return borrower.getTrustScore() >= 50;
    }

    @Transactional
    public void recordCompletedBorrow(User borrower, boolean onTime, boolean damageReported) {
        int current = borrower.getTrustScore();
        if (damageReported) {
            current = Math.max(MIN_TRUST_SCORE, current - DAMAGE_PENALTY);
        } else if (onTime) {
            current = Math.min(MAX_TRUST_SCORE, current + ON_TIME_RETURN_BONUS);
        } else {
            current = Math.max(MIN_TRUST_SCORE, current - OVERDUE_RETURN_PENALTY);
        }
        borrower.setTrustScore(current);
        userRepository.save(borrower);
    }

    @Transactional
    public void recordCompletedExchange(User user, boolean damageFlagged) {
        int current = user.getTrustScore();
        if (damageFlagged) {
            current = Math.max(MIN_TRUST_SCORE, current - DAMAGE_PENALTY);
        } else {
            current = Math.min(MAX_TRUST_SCORE, current + EXCHANGE_COMPLETION_BONUS);
        }
        user.setTrustScore(current);
        userRepository.save(user);
    }
}
