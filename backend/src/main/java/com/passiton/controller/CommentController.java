package com.passiton.controller;

import com.passiton.dto.CommentRequest;
import com.passiton.dto.CommentResponse;
import com.passiton.service.ReviewAndDiscussionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final ReviewAndDiscussionService commentService;

    public CommentController(ReviewAndDiscussionService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/resource/{resourceId}")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long resourceId,
            @Valid @RequestBody CommentRequest request
    ) {
        return ResponseEntity.ok(commentService.addComment(resourceId, request));
    }

    @GetMapping("/resource/{resourceId}")
    public ResponseEntity<List<CommentResponse>> getComments(@PathVariable Long resourceId) {
        return ResponseEntity.ok(commentService.getCommentsForResource(resourceId));
    }
}
