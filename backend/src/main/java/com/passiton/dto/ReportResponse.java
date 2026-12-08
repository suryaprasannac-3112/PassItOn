package com.passiton.dto;

import com.passiton.model.Report;
import com.passiton.model.ReportReason;
import com.passiton.model.ReportStatus;

import java.time.LocalDateTime;

public class ReportResponse {

    private Long id;
    private UserResponse reporter;
    private UserResponse reportedUser;
    private ResourceResponse reportedResource;
    private ReportReason reason;
    private String description;
    private ReportStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
    private UserResponse resolvedBy;

    public ReportResponse() {
    }

    public static ReportResponse fromEntity(Report report) {
        if (report == null) return null;
        ReportResponse res = new ReportResponse();
        res.setId(report.getId());
        res.setReporter(report.getReporter() != null ? UserResponse.fromEntity(report.getReporter()) : null);
        res.setReportedUser(report.getReportedUser() != null ? UserResponse.fromEntity(report.getReportedUser()) : null);
        res.setReportedResource(report.getReportedResource() != null ? ResourceResponse.fromEntity(report.getReportedResource()) : null);
        res.setReason(report.getReason());
        res.setDescription(report.getDescription());
        res.setStatus(report.getStatus());
        res.setCreatedAt(report.getCreatedAt());
        res.setResolvedAt(report.getResolvedAt());
        res.setResolvedBy(report.getResolvedBy() != null ? UserResponse.fromEntity(report.getResolvedBy()) : null);
        return res;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserResponse getReporter() {
        return reporter;
    }

    public void setReporter(UserResponse reporter) {
        this.reporter = reporter;
    }

    public UserResponse getReportedUser() {
        return reportedUser;
    }

    public void setReportedUser(UserResponse reportedUser) {
        this.reportedUser = reportedUser;
    }

    public ResourceResponse getReportedResource() {
        return reportedResource;
    }

    public void setReportedResource(ResourceResponse reportedResource) {
        this.reportedResource = reportedResource;
    }

    public ReportReason getReason() {
        return reason;
    }

    public void setReason(ReportReason reason) {
        this.reason = reason;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ReportStatus getStatus() {
        return status;
    }

    public void setStatus(ReportStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public UserResponse getResolvedBy() {
        return resolvedBy;
    }

    public void setResolvedBy(UserResponse resolvedBy) {
        this.resolvedBy = resolvedBy;
    }
}
