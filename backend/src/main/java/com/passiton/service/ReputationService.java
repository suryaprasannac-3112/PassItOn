package com.passiton.service;

import com.passiton.dto.ReputationResponse;
import com.passiton.model.*;
import com.passiton.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReputationService {

    private final UserRepository userRepository;
    private final ExchangeProposalRepository exchangeProposalRepository;
    private final ReviewRepository reviewRepository;
    private final ResourceItemRepository resourceRepository;
    private final ReportRepository reportRepository;

    public ReputationService(UserRepository userRepository,
                             ExchangeProposalRepository exchangeProposalRepository,
                             ReviewRepository reviewRepository,
                             ResourceItemRepository resourceRepository,
                             ReportRepository reportRepository) {
        this.userRepository = userRepository;
        this.exchangeProposalRepository = exchangeProposalRepository;
        this.reviewRepository = reviewRepository;
        this.resourceRepository = resourceRepository;
        this.reportRepository = reportRepository;
    }

    public ReputationResponse getUserReputation(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        // 1. Completed exchanges count
        long completedAsProposer = exchangeProposalRepository.countByProposerIdAndStatus(userId, ExchangeProposal.ExchangeStatus.COMPLETED);
        long completedAsOwner = exchangeProposalRepository.countByOwnerIdAndStatus(userId, ExchangeProposal.ExchangeStatus.COMPLETED);
        long totalCompletedExchanges = completedAsProposer + completedAsOwner;

        // 2. Ratings received on user's uploaded resources
        List<ResourceItem> userResources = resourceRepository.findByUploaderIdOrderByCreatedAtDesc(userId);
        long totalRatings = 0;
        double sumRatings = 0.0;
        for (ResourceItem item : userResources) {
            List<Review> reviews = reviewRepository.findByResourceItemIdOrderByCreatedAtDesc(item.getId());
            totalRatings += reviews.size();
            for (Review r : reviews) {
                sumRatings += r.getRating();
            }
        }
        double avgRating = totalRatings > 0 ? Math.round((sumRatings / totalRatings) * 10.0) / 10.0 : 0.0;

        // 3. Resolved reports against this user
        long upheldReports = reportRepository.countByReportedUserIdAndStatus(userId, ReportStatus.RESOLVED);

        // 4. Calculate transparent reputation score
        double baseScore = 50.0;
        double exchangeBonus = Math.min(30.0, totalCompletedExchanges * 5.0);
        double ratingBonus = avgRating > 0 ? Math.max(-20.0, Math.min(20.0, (avgRating - 3.0) * 10.0)) : 0.0;
        double reportPenalty = upheldReports * 15.0;

        double calculatedScore = Math.max(0.0, Math.min(100.0, baseScore + exchangeBonus + ratingBonus - reportPenalty));
        double finalScore = Math.round(calculatedScore * 10.0) / 10.0;

        String explanation = String.format(
                "Base (50.0) + Completed Exchanges (%d × 5 = +%.1f) + Rating Adjustment (avg %.1f = %+.1f) - Penalty (%d resolved reports = -%.1f) => Final Reputation: %.1f/100",
                totalCompletedExchanges, exchangeBonus, avgRating, ratingBonus, upheldReports, reportPenalty, finalScore
        );

        return new ReputationResponse(
                user.getId(),
                user.getFullName(),
                avgRating,
                totalCompletedExchanges,
                totalRatings,
                finalScore,
                explanation
        );
    }
}
