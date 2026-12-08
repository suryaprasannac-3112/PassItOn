package com.passiton.dto;

import com.passiton.model.Role;
import com.passiton.model.User;

import java.time.LocalDateTime;

public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String department;
    private Role role;
    private String college;
    private String semester;
    private String subjects;
    private Integer trustScore;
    private Boolean campusVerified;
    private Boolean marketingConsent;
    private String rollNumber;
    private String employeeId;
    private Boolean deletionRequested;
    private String deletionReason;
    private LocalDateTime deletionRequestedAt;
    private LocalDateTime createdAt;

    public UserResponse() {}

    public static UserResponse fromEntity(User user) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setDepartment(user.getDepartment());
        dto.setRole(user.getRole());
        dto.setCollege(user.getCollege());
        dto.setSemester(user.getSemester());
        dto.setSubjects(user.getSubjects());
        dto.setRollNumber(user.getRollNumber());
        dto.setEmployeeId(user.getEmployeeId());
        dto.setDeletionRequested(user.getDeletionRequested());
        dto.setDeletionReason(user.getDeletionReason());
        dto.setDeletionRequestedAt(user.getDeletionRequestedAt());
        dto.setTrustScore(user.getTrustScore());
        dto.setCampusVerified(user.getCampusVerified());
        dto.setMarketingConsent(user.getMarketingConsent());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getCollege() {
        return college;
    }

    public void setCollege(String college) {
        this.college = college;
    }

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }

    public String getSubjects() {
        return subjects;
    }

    public void setSubjects(String subjects) {
        this.subjects = subjects;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Integer getTrustScore() {
        return trustScore;
    }

    public void setTrustScore(Integer trustScore) {
        this.trustScore = trustScore;
    }

    public Boolean getCampusVerified() {
        return campusVerified;
    }

    public void setCampusVerified(Boolean campusVerified) {
        this.campusVerified = campusVerified;
    }

    public Boolean getMarketingConsent() {
        return marketingConsent;
    }

    public void setMarketingConsent(Boolean marketingConsent) {
        this.marketingConsent = marketingConsent;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public Boolean getDeletionRequested() {
        return deletionRequested;
    }

    public void setDeletionRequested(Boolean deletionRequested) {
        this.deletionRequested = deletionRequested;
    }

    public String getDeletionReason() {
        return deletionReason;
    }

    public void setDeletionReason(String deletionReason) {
        this.deletionReason = deletionReason;
    }

    public LocalDateTime getDeletionRequestedAt() {
        return deletionRequestedAt;
    }

    public void setDeletionRequestedAt(LocalDateTime deletionRequestedAt) {
        this.deletionRequestedAt = deletionRequestedAt;
    }
}
