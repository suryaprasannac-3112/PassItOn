package com.passiton.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "copyright_reports")
public class CopyrightReport {

    public enum ReportStatus {
        PENDING_REVIEW,
        TAKEDOWN_APPROVED,
        DISMISSED
    }

    public enum InfringementType {
        ORIGINAL_AUTHOR_RIGHTS,
        PUBLISHER_COPYRIGHT,
        CONFIDENTIAL_EXAM_PAPER,
        UNAUTHORIZED_SCAN
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "resource_item_id", nullable = false)
    private ResourceItem resourceItem;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String reporterName;

    @NotBlank
    @Email
    @Column(nullable = false, length = 120)
    private String reporterEmail;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private InfringementType infringementType;

    @NotBlank
    @Column(columnDefinition = "TEXT", nullable = false)
    private String details;

    @Column(nullable = false)
    private Boolean declaredUnderHonor = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ReportStatus status = ReportStatus.PENDING_REVIEW;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public CopyrightReport() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ResourceItem getResourceItem() {
        return resourceItem;
    }

    public void setResourceItem(ResourceItem resourceItem) {
        this.resourceItem = resourceItem;
    }

    public String getReporterName() {
        return reporterName;
    }

    public void setReporterName(String reporterName) {
        this.reporterName = reporterName;
    }

    public String getReporterEmail() {
        return reporterEmail;
    }

    public void setReporterEmail(String reporterEmail) {
        this.reporterEmail = reporterEmail;
    }

    public InfringementType getInfringementType() {
        return infringementType;
    }

    public void setInfringementType(InfringementType infringementType) {
        this.infringementType = infringementType;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public Boolean getDeclaredUnderHonor() {
        return declaredUnderHonor;
    }

    public void setDeclaredUnderHonor(Boolean declaredUnderHonor) {
        this.declaredUnderHonor = declaredUnderHonor;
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
}
