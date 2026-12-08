package com.passiton.dto;

import java.time.LocalDateTime;

public class SuspiciousActivityDto {

    private String id;
    private String type; // e.g. UNVERIFIED_UPLOADER, RAPID_UPLOADS, LOW_TRUST_ACTIVITY, OPEN_REPORT, OVERDUE_EXCHANGE, ANOMALOUS_FILE
    private String severity; // HIGH, MEDIUM, LOW
    private String title;
    private String description;
    private String entityType; // USER, RESOURCE, EXCHANGE, REPORT
    private Long entityId;
    private String entityName;
    private LocalDateTime timestamp;
    private String recommendedAction;

    public SuspiciousActivityDto() {
    }

    public SuspiciousActivityDto(String id, String type, String severity, String title, String description,
                                 String entityType, Long entityId, String entityName, LocalDateTime timestamp,
                                 String recommendedAction) {
        this.id = id;
        this.type = type;
        this.severity = severity;
        this.title = title;
        this.description = description;
        this.entityType = entityType;
        this.entityId = entityId;
        this.entityName = entityName;
        this.timestamp = timestamp;
        this.recommendedAction = recommendedAction;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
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

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public Long getEntityId() {
        return entityId;
    }

    public void setEntityId(Long entityId) {
        this.entityId = entityId;
    }

    public String getEntityName() {
        return entityName;
    }

    public void setEntityName(String entityName) {
        this.entityName = entityName;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getRecommendedAction() {
        return recommendedAction;
    }

    public void setRecommendedAction(String recommendedAction) {
        this.recommendedAction = recommendedAction;
    }
}
