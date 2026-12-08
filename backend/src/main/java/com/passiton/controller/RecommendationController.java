package com.passiton.controller;

import com.passiton.dto.ResourceResponse;
import com.passiton.service.RecommendationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@Tag(name = "Recommendations", description = "Rule-based recommendation engine for campus resources")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    @Operation(summary = "Get personalized resource recommendations", description = "Returns a ranked list of recommended resources based on user department, wishlist, past requests, and ratings.")
    public ResponseEntity<List<ResourceResponse>> getRecommendations(
            @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(recommendationService.getRecommendations(limit));
    }
}
