package com.passiton.dto;

import com.passiton.model.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ResourceResponse {
    private Long id;
    private String title;
    private String description;
    private String courseCode;
    private String department;
    private ResourceCategory category;
    private ListingType listingType;
    private ItemCondition conditionStatus;
    private BigDecimal price;
    private String location;
    private String fileName;
    private Long fileSize;
    private Long uploaderId;
    private String uploaderName;
    private String uploaderDepartment;
    private Integer uploaderTrustScore;
    private AvailabilityStatus availability;
    private VerificationStatus verificationStatus;
    private String verifiedByName;
    private LocalDateTime verifiedAt;
    private ResourceVisibility visibility;
    private Boolean facultyOnly = false;
    private java.util.List<String> imageUrls = new java.util.ArrayList<>();
    private Boolean isWishlisted = false;
    private Integer downloadCount;
    private Double averageRating;
    private Integer reviewCount;
    private LocalDateTime createdAt;

    public ResourceResponse() {}

    public static ResourceResponse fromEntity(ResourceItem item) {
        ResourceResponse dto = new ResourceResponse();
        dto.setId(item.getId());
        dto.setTitle(item.getTitle());
        dto.setDescription(item.getDescription());
        dto.setCourseCode(item.getCourseCode());
        dto.setDepartment(item.getDepartment());
        dto.setCategory(item.getCategory());
        dto.setListingType(item.getListingType());
        dto.setConditionStatus(item.getConditionStatus());
        dto.setPrice(item.getPrice());
        dto.setLocation(item.getLocation());
        dto.setFileName(item.getFileName());
        dto.setFileSize(item.getFileSize());
        if (item.getUploader() != null) {
            dto.setUploaderId(item.getUploader().getId());
            dto.setUploaderName(item.getUploader().getName());
            dto.setUploaderDepartment(item.getUploader().getDepartment());
            dto.setUploaderTrustScore(item.getUploader().getTrustScore());
        }
        dto.setAvailability(item.getAvailability());
        dto.setVerificationStatus(item.getVerificationStatus());
        if (item.getVerifiedBy() != null) {
            dto.setVerifiedByName(item.getVerifiedBy().getName());
        }
        dto.setVerifiedAt(item.getVerifiedAt());
        dto.setVisibility(item.getVisibility());
        dto.setFacultyOnly(item.getVisibility() == ResourceVisibility.FACULTY_ONLY);
        if (item.getImages() != null && !item.getImages().isEmpty()) {
            dto.setImageUrls(item.getImages().stream().map(img -> img != null ? img.getImageUrl() : "").collect(java.util.stream.Collectors.toList()));
        }
        dto.setDownloadCount(item.getDownloadCount());
        dto.setAverageRating(item.getAverageRating());
        dto.setReviewCount(item.getReviewCount());
        dto.setCreatedAt(item.getCreatedAt());
        return dto;
    }

    public static ResourceResponse fromEntity(ResourceItem item, boolean isWishlisted) {
        ResourceResponse dto = fromEntity(item);
        if (dto != null) {
            dto.setWishlisted(isWishlisted);
        }
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public ResourceCategory getCategory() {
        return category;
    }

    public void setCategory(ResourceCategory category) {
        this.category = category;
    }

    public ListingType getListingType() {
        return listingType;
    }

    public void setListingType(ListingType listingType) {
        this.listingType = listingType;
    }

    public ItemCondition getConditionStatus() {
        return conditionStatus;
    }

    public void setConditionStatus(ItemCondition conditionStatus) {
        this.conditionStatus = conditionStatus;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public Long getUploaderId() {
        return uploaderId;
    }

    public void setUploaderId(Long uploaderId) {
        this.uploaderId = uploaderId;
    }

    public String getUploaderName() {
        return uploaderName;
    }

    public void setUploaderName(String uploaderName) {
        this.uploaderName = uploaderName;
    }

    public String getUploaderDepartment() {
        return uploaderDepartment;
    }

    public void setUploaderDepartment(String uploaderDepartment) {
        this.uploaderDepartment = uploaderDepartment;
    }

    public Integer getUploaderTrustScore() {
        return uploaderTrustScore;
    }

    public void setUploaderTrustScore(Integer uploaderTrustScore) {
        this.uploaderTrustScore = uploaderTrustScore;
    }

    public AvailabilityStatus getAvailability() {
        return availability;
    }

    public void setAvailability(AvailabilityStatus availability) {
        this.availability = availability;
    }

    public Integer getDownloadCount() {
        return downloadCount;
    }

    public void setDownloadCount(Integer downloadCount) {
        this.downloadCount = downloadCount;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(VerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public String getVerifiedByName() {
        return verifiedByName;
    }

    public void setVerifiedByName(String verifiedByName) {
        this.verifiedByName = verifiedByName;
    }

    public LocalDateTime getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(LocalDateTime verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public ResourceVisibility getVisibility() {
        return visibility;
    }

    public void setVisibility(ResourceVisibility visibility) {
        this.visibility = visibility;
    }

    public java.util.List<String> getImageUrls() {
        return imageUrls;
    }

    public void setImageUrls(java.util.List<String> imageUrls) {
        this.imageUrls = imageUrls;
    }

    public Boolean getIsWishlisted() {
        return isWishlisted;
    }

    public boolean isWishlisted() {
        return Boolean.TRUE.equals(isWishlisted);
    }

    public void setIsWishlisted(Boolean isWishlisted) {
        this.isWishlisted = isWishlisted;
    }

    public void setWishlisted(boolean wishlisted) {
        this.isWishlisted = wishlisted;
    }

    public Boolean getFacultyOnly() {
        return facultyOnly;
    }

    public boolean isFacultyOnly() {
        return Boolean.TRUE.equals(facultyOnly);
    }

    public void setFacultyOnly(Boolean facultyOnly) {
        this.facultyOnly = facultyOnly;
    }
}
