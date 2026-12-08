package com.passiton.dto;

import com.passiton.model.Review;

import java.time.LocalDateTime;

public class ReviewResponse {
    private Long id;
    private Long resourceItemId;
    private Long userId;
    private String userName;
    private String userDepartment;
    private Integer userTrustScore;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;

    public ReviewResponse() {}

    public static ReviewResponse fromEntity(Review r) {
        ReviewResponse dto = new ReviewResponse();
        dto.setId(r.getId());
        if (r.getResourceItem() != null) {
            dto.setResourceItemId(r.getResourceItem().getId());
        }
        if (r.getUser() != null) {
            dto.setUserId(r.getUser().getId());
            dto.setUserName(r.getUser().getName());
            dto.setUserDepartment(r.getUser().getDepartment());
            dto.setUserTrustScore(r.getUser().getTrustScore());
        }
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getResourceItemId() {
        return resourceItemId;
    }

    public void setResourceItemId(Long resourceItemId) {
        this.resourceItemId = resourceItemId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserDepartment() {
        return userDepartment;
    }

    public void setUserDepartment(String userDepartment) {
        this.userDepartment = userDepartment;
    }

    public Integer getUserTrustScore() {
        return userTrustScore;
    }

    public void setUserTrustScore(Integer userTrustScore) {
        this.userTrustScore = userTrustScore;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
