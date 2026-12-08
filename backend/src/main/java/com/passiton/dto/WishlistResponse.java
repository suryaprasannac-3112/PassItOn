package com.passiton.dto;

import com.passiton.model.WishlistItem;

import java.time.LocalDateTime;

public class WishlistResponse {

    private Long id;
    private Long userId;
    private ResourceResponse resource;
    private LocalDateTime createdAt;

    public WishlistResponse() {
    }

    public WishlistResponse(Long id, Long userId, ResourceResponse resource, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.resource = resource;
        this.createdAt = createdAt;
    }

    public static WishlistResponse fromEntity(WishlistItem item) {
        if (item == null) return null;
        return new WishlistResponse(
                item.getId(),
                item.getUser() != null ? item.getUser().getId() : null,
                item.getResource() != null ? ResourceResponse.fromEntity(item.getResource(), true) : null,
                item.getCreatedAt()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public ResourceResponse getResource() {
        return resource;
    }

    public void setResource(ResourceResponse resource) {
        this.resource = resource;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Long getWishlistId() {
        return id;
    }

    public Long getResourceId() {
        return resource != null ? resource.getId() : null;
    }

    public String getTitle() {
        return resource != null ? resource.getTitle() : null;
    }

    public String getCourseCode() {
        return resource != null ? resource.getCourseCode() : null;
    }

    public String getDepartment() {
        return resource != null ? resource.getDepartment() : null;
    }

    public String getDescription() {
        return resource != null ? resource.getDescription() : null;
    }

    public java.math.BigDecimal getPrice() {
        return resource != null ? resource.getPrice() : null;
    }

    public String getCategory() {
        return resource != null && resource.getCategory() != null ? resource.getCategory().name() : null;
    }

    public String getListingType() {
        return resource != null && resource.getListingType() != null ? resource.getListingType().name() : null;
    }

    public String getConditionStatus() {
        return resource != null && resource.getConditionStatus() != null ? resource.getConditionStatus().name() : null;
    }

    public String getUploaderName() {
        return resource != null ? resource.getUploaderName() : null;
    }

    public Integer getUploaderTrustScore() {
        return resource != null ? resource.getUploaderTrustScore() : null;
    }
}
