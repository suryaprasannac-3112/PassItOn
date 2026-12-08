package com.passiton.controller;

import com.passiton.dto.ReviewRequest;
import com.passiton.dto.ReviewResponse;
import com.passiton.service.ReviewAndDiscussionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewAndDiscussionService reviewService;

    public ReviewController(ReviewAndDiscussionService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/resource/{resourceId}")
    public ResponseEntity<ReviewResponse> addReview(
            @PathVariable Long resourceId,
            @Valid @RequestBody ReviewRequest request
    ) {
        return ResponseEntity.ok(reviewService.addReview(resourceId, request));
    }

    @GetMapping("/resource/{resourceId}")
    public ResponseEntity<List<ReviewResponse>> getReviews(@PathVariable Long resourceId) {
        return ResponseEntity.ok(reviewService.getReviewsForResource(resourceId));
    }
}
