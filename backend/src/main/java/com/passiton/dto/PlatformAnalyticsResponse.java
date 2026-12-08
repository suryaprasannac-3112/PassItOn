package com.passiton.dto;

import java.util.List;
import java.util.Map;

public class PlatformAnalyticsResponse {

    private long totalUsers;
    private long totalStudents;
    private long totalFaculty;
    private long totalAdmins;
    private long verifiedUsers;
    private long unverifiedUsers;

    private long totalResources;
    private long approvedResources;
    private long pendingResources;
    private long rejectedResources;
    private long totalDownloads;

    private long totalExchanges;
    private long activeExchanges;
    private long completedExchanges;
    private long overdueExchanges;

    private long openReports;
    private long resolvedReports;

    private double averageCampusTrustScore;

    private Map<String, Long> categoryDistribution;
    private Map<String, Long> departmentDistribution;
    private List<AuditLogDto> recentAuditLogs;

    public PlatformAnalyticsResponse() {
    }

    public static class AuditLogDto {
        private Long id;
        private String actorName;
        private String actorEmail;
        private String action;
        private String entityType;
        private Long entityId;
        private String metadata;
        private String timestamp;

        public AuditLogDto() {}

        public AuditLogDto(Long id, String actorName, String actorEmail, String action, String entityType, Long entityId, String metadata, String timestamp) {
            this.id = id;
            this.actorName = actorName;
            this.actorEmail = actorEmail;
            this.action = action;
            this.entityType = entityType;
            this.entityId = entityId;
            this.metadata = metadata;
            this.timestamp = timestamp;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getActorName() { return actorName; }
        public void setActorName(String actorName) { this.actorName = actorName; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public Long getEntityId() { return entityId; }
        public void setEntityId(Long entityId) { this.entityId = entityId; }
        public String getMetadata() { return metadata; }
        public void setMetadata(String metadata) { this.metadata = metadata; }
        public String getTimestamp() { return timestamp; }
        public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalFaculty() {
        return totalFaculty;
    }

    public void setTotalFaculty(long totalFaculty) {
        this.totalFaculty = totalFaculty;
    }

    public long getTotalAdmins() {
        return totalAdmins;
    }

    public void setTotalAdmins(long totalAdmins) {
        this.totalAdmins = totalAdmins;
    }

    public long getVerifiedUsers() {
        return verifiedUsers;
    }

    public void setVerifiedUsers(long verifiedUsers) {
        this.verifiedUsers = verifiedUsers;
    }

    public long getUnverifiedUsers() {
        return unverifiedUsers;
    }

    public void setUnverifiedUsers(long unverifiedUsers) {
        this.unverifiedUsers = unverifiedUsers;
    }

    public long getTotalResources() {
        return totalResources;
    }

    public void setTotalResources(long totalResources) {
        this.totalResources = totalResources;
    }

    public long getApprovedResources() {
        return approvedResources;
    }

    public void setApprovedResources(long approvedResources) {
        this.approvedResources = approvedResources;
    }

    public long getPendingResources() {
        return pendingResources;
    }

    public void setPendingResources(long pendingResources) {
        this.pendingResources = pendingResources;
    }

    public long getRejectedResources() {
        return rejectedResources;
    }

    public void setRejectedResources(long rejectedResources) {
        this.rejectedResources = rejectedResources;
    }

    public long getTotalDownloads() {
        return totalDownloads;
    }

    public void setTotalDownloads(long totalDownloads) {
        this.totalDownloads = totalDownloads;
    }

    public long getTotalExchanges() {
        return totalExchanges;
    }

    public void setTotalExchanges(long totalExchanges) {
        this.totalExchanges = totalExchanges;
    }

    public long getActiveExchanges() {
        return activeExchanges;
    }

    public void setActiveExchanges(long activeExchanges) {
        this.activeExchanges = activeExchanges;
    }

    public long getCompletedExchanges() {
        return completedExchanges;
    }

    public void setCompletedExchanges(long completedExchanges) {
        this.completedExchanges = completedExchanges;
    }

    public long getOverdueExchanges() {
        return overdueExchanges;
    }

    public void setOverdueExchanges(long overdueExchanges) {
        this.overdueExchanges = overdueExchanges;
    }

    public long getOpenReports() {
        return openReports;
    }

    public void setOpenReports(long openReports) {
        this.openReports = openReports;
    }

    public long getResolvedReports() {
        return resolvedReports;
    }

    public void setResolvedReports(long resolvedReports) {
        this.resolvedReports = resolvedReports;
    }

    public double getAverageCampusTrustScore() {
        return averageCampusTrustScore;
    }

    public void setAverageCampusTrustScore(double averageCampusTrustScore) {
        this.averageCampusTrustScore = averageCampusTrustScore;
    }

    public Map<String, Long> getCategoryDistribution() {
        return categoryDistribution;
    }

    public void setCategoryDistribution(Map<String, Long> categoryDistribution) {
        this.categoryDistribution = categoryDistribution;
    }

    public Map<String, Long> getDepartmentDistribution() {
        return departmentDistribution;
    }

    public void setDepartmentDistribution(Map<String, Long> departmentDistribution) {
        this.departmentDistribution = departmentDistribution;
    }

    public List<AuditLogDto> getRecentAuditLogs() {
        return recentAuditLogs;
    }

    public void setRecentAuditLogs(List<AuditLogDto> recentAuditLogs) {
        this.recentAuditLogs = recentAuditLogs;
    }
}
