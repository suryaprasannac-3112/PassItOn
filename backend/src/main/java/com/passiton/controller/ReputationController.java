package com.passiton.controller;

import com.passiton.dto.ReputationResponse;
import com.passiton.service.ReputationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users & Reputation", description = "Endpoints for user profile and reputation metrics")
public class ReputationController {

    private final ReputationService reputationService;

    public ReputationController(ReputationService reputationService) {
        this.reputationService = reputationService;
    }

    @GetMapping("/{id}/reputation")
    @Operation(summary = "Get user reputation score", description = "Returns transparent, explainable reputation metrics based on successful exchanges, ratings, returns, and report history.")
    public ResponseEntity<ReputationResponse> getUserReputation(@PathVariable Long id) {
        return ResponseEntity.ok(reputationService.getUserReputation(id));
    }
}
