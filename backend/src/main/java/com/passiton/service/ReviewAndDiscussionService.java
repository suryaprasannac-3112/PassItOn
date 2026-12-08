package com.passiton.service;

import com.passiton.dto.CommentRequest;
import com.passiton.dto.CommentResponse;
import com.passiton.dto.ReviewRequest;
import com.passiton.dto.ReviewResponse;
import com.passiton.model.DiscussionComment;
import com.passiton.model.ResourceItem;
import com.passiton.model.Review;
import com.passiton.model.User;
import com.passiton.repository.DiscussionCommentRepository;
import com.passiton.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewAndDiscussionService {

    private final ReviewRepository reviewRepository;
    private final DiscussionCommentRepository commentRepository;
    private final ResourceService resourceService;
    private final AuthService authService;

    public ReviewAndDiscussionService(ReviewRepository reviewRepository,
                                      DiscussionCommentRepository commentRepository,
                                      ResourceService resourceService,
                                      AuthService authService) {
        this.reviewRepository = reviewRepository;
        this.commentRepository = commentRepository;
        this.resourceService = resourceService;
        this.authService = authService;
    }

    @Transactional
    public ReviewResponse addReview(Long resourceId, ReviewRequest req) {
        User user = authService.getCurrentAuthenticatedUser();
        ResourceItem item = resourceService.getResourceEntityById(resourceId);

        if (item.getUploader().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You cannot review your own uploaded resource.");
        }

        if (reviewRepository.existsByResourceItemIdAndUserId(resourceId, user.getId())) {
            throw new IllegalArgumentException("You have already submitted a review for this resource.");
        }

        Review review = new Review(item, user, req.getRating(), req.getComment().trim());
        Review saved = reviewRepository.save(review);

        // Recalculate rating
        List<Review> allReviews = reviewRepository.findByResourceItemIdOrderByCreatedAtDesc(resourceId);
        double avg = allReviews.stream().mapToInt(r -> r.getRating()).average().orElse(0.0);
        resourceService.updateRatings(resourceId, avg, allReviews.size());

        return ReviewResponse.fromEntity(saved);
    }

    public List<ReviewResponse> getReviewsForResource(Long resourceId) {
        return reviewRepository.findByResourceItemIdOrderByCreatedAtDesc(resourceId)
                .stream().map(ReviewResponse::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public CommentResponse addComment(Long resourceId, CommentRequest req) {
        User user = authService.getCurrentAuthenticatedUser();
        ResourceItem item = resourceService.getResourceEntityById(resourceId);

        DiscussionComment comment = new DiscussionComment(
                item,
                user,
                req.getContent().trim(),
                req.getParentCommentId()
        );

        DiscussionComment saved = commentRepository.save(comment);
        return CommentResponse.fromEntity(saved);
    }

    public List<CommentResponse> getCommentsForResource(Long resourceId) {
        return commentRepository.findByResourceItemIdOrderByCreatedAtAsc(resourceId)
                .stream().map(CommentResponse::fromEntity).collect(Collectors.toList());
    }
}
