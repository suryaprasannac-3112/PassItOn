package com.passiton.service;

import com.passiton.dto.ResourceResponse;
import com.passiton.model.*;
import com.passiton.repository.ExchangeProposalRepository;
import com.passiton.repository.ResourceItemRepository;
import com.passiton.repository.WishlistRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private final ResourceItemRepository resourceRepository;
    private final WishlistRepository wishlistRepository;
    private final ExchangeProposalRepository exchangeProposalRepository;
    private final AuthService authService;

    public RecommendationService(ResourceItemRepository resourceRepository,
                                 WishlistRepository wishlistRepository,
                                 ExchangeProposalRepository exchangeProposalRepository,
                                 AuthService authService) {
        this.resourceRepository = resourceRepository;
        this.wishlistRepository = wishlistRepository;
        this.exchangeProposalRepository = exchangeProposalRepository;
        this.authService = authService;
    }

    public List<ResourceResponse> getRecommendations(int limit) {
        User currentUser = null;
        try {
            currentUser = authService.getCurrentAuthenticatedUser();
        } catch (Exception ignored) {
        }

        // Candidates: Active, approved, available resources
        List<ResourceItem> candidates = resourceRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .filter(r -> r.getVerificationStatus() == VerificationStatus.APPROVED)
                .filter(r -> r.getAvailability() == AvailabilityStatus.AVAILABLE)
                .collect(Collectors.toList());

        if (currentUser == null) {
            // Unauthenticated: Rank by rating and recency
            return candidates.stream()
                    .sorted((a, b) -> Double.compare(
                            (b.getAverageRating() != null ? b.getAverageRating() : 0.0),
                            (a.getAverageRating() != null ? a.getAverageRating() : 0.0)
                    ))
                    .limit(limit)
                    .map(ResourceResponse::fromEntity)
                    .collect(Collectors.toList());
        }

        final Long currentUserId = currentUser.getId();
        final String userDepartment = currentUser.getDepartment();

        // Exclude user's own items
        List<ResourceItem> filteredCandidates = candidates.stream()
                .filter(r -> !r.getUploader().getId().equals(currentUserId))
                .collect(Collectors.toList());

        // Gather user interests: categories in wishlist
        Set<ResourceCategory> wishlistCategories = wishlistRepository.findByUserIdOrderByCreatedAtDesc(currentUserId)
                .stream()
                .map(w -> w.getResource().getCategory())
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        // Gather categories from user's exchange requests
        Set<ResourceCategory> requestedCategories = exchangeProposalRepository.findByProposerIdOrderByCreatedAtDesc(currentUserId)
                .stream()
                .map(ep -> ep.getTargetItem().getCategory())
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);

        // Score each candidate
        Map<ResourceItem, Double> scores = new HashMap<>();
        for (ResourceItem item : filteredCandidates) {
            double score = 0.0;

            // 1. Department affinity (+30 pts)
            if (userDepartment != null && userDepartment.equalsIgnoreCase(item.getDepartment())) {
                score += 30.0;
            }

            // 2. Wishlist category affinity (+25 pts)
            if (item.getCategory() != null && wishlistCategories.contains(item.getCategory())) {
                score += 25.0;
            }

            // 3. Past exchange category affinity (+20 pts)
            if (item.getCategory() != null && requestedCategories.contains(item.getCategory())) {
                score += 20.0;
            }

            // 4. Rating boost (up to 25 pts)
            if (item.getAverageRating() != null && item.getAverageRating() > 0) {
                score += (item.getAverageRating() * 5.0);
            }

            // 5. Recency boost (+10 pts)
            if (item.getCreatedAt() != null && item.getCreatedAt().isAfter(oneWeekAgo)) {
                score += 10.0;
            }

            scores.put(item, score);
        }

        return filteredCandidates.stream()
                .sorted((a, b) -> Double.compare(scores.getOrDefault(b, 0.0), scores.getOrDefault(a, 0.0)))
                .limit(limit)
                .map(ResourceResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
