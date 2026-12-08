package com.passiton.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "condition_audit_logs")
public class ConditionAuditLog {

    public enum InspectionStage {
        HANDOVER_OUTBOUND,
        RETURN_INBOUND
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "borrow_request_id", nullable = false)
    private BorrowRequest borrowRequest;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "inspector_id", nullable = false)
    private User inspector;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private InspectionStage inspectionStage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ItemCondition conditionGrade;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private Boolean damageFlag = false;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ConditionAuditLog() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BorrowRequest getBorrowRequest() {
        return borrowRequest;
    }

    public void setBorrowRequest(BorrowRequest borrowRequest) {
        this.borrowRequest = borrowRequest;
    }

    public User getInspector() {
        return inspector;
    }

    public void setInspector(User inspector) {
        this.inspector = inspector;
    }

    public InspectionStage getInspectionStage() {
        return inspectionStage;
    }

    public void setInspectionStage(InspectionStage inspectionStage) {
        this.inspectionStage = inspectionStage;
    }

    public ItemCondition getConditionGrade() {
        return conditionGrade;
    }

    public void setConditionGrade(ItemCondition conditionGrade) {
        this.conditionGrade = conditionGrade;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Boolean getDamageFlag() {
        return damageFlag;
    }

    public void setDamageFlag(Boolean damageFlag) {
        this.damageFlag = damageFlag;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
