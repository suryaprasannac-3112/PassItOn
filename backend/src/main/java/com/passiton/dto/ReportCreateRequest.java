package com.passiton.dto;

import com.passiton.model.ReportReason;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ReportCreateRequest {

    private Long reportedUserId;

    private Long reportedResourceId;

    @NotNull(message = "Report reason is required")
    private ReportReason reason;

    @NotBlank(message = "Report description is required")
    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    public ReportCreateRequest() {
    }

    public ReportCreateRequest(Long reportedUserId, Long reportedResourceId, ReportReason reason, String description) {
        this.reportedUserId = reportedUserId;
        this.reportedResourceId = reportedResourceId;
        this.reason = reason;
        this.description = description;
    }

    public Long getReportedUserId() {
        return reportedUserId;
    }

    public void setReportedUserId(Long reportedUserId) {
        this.reportedUserId = reportedUserId;
    }

    public Long getReportedResourceId() {
        return reportedResourceId;
    }

    public void setReportedResourceId(Long reportedResourceId) {
        this.reportedResourceId = reportedResourceId;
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
}
