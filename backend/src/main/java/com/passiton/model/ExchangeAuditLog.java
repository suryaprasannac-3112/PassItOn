package com.passiton.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exchange_audit_logs")
public class ExchangeAuditLog {

    public enum AuditRole {
        PROPOSER_INSPECTION, // Proposer inspected the Target Item
        OWNER_INSPECTION     // Owner inspected the Offered Item
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "exchange_proposal_id", nullable = false)
    private ExchangeProposal exchangeProposal;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "inspector_id", nullable = false)
    private User inspector;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private AuditRole auditRole;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ItemCondition conditionGrade;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private Boolean damageFlag = false;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ExchangeAuditLog() {
    }

    public ExchangeAuditLog(ExchangeProposal exchangeProposal, User inspector, AuditRole auditRole,
                            ItemCondition conditionGrade, String notes, Boolean damageFlag) {
        this.exchangeProposal = exchangeProposal;
        this.inspector = inspector;
        this.auditRole = auditRole;
        this.conditionGrade = conditionGrade;
        this.notes = notes;
        this.damageFlag = damageFlag != null ? damageFlag : false;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ExchangeProposal getExchangeProposal() {
        return exchangeProposal;
    }

    public void setExchangeProposal(ExchangeProposal exchangeProposal) {
        this.exchangeProposal = exchangeProposal;
    }

    public User getInspector() {
        return inspector;
    }

    public void setInspector(User inspector) {
        this.inspector = inspector;
    }

    public AuditRole getAuditRole() {
        return auditRole;
    }

    public void setAuditRole(AuditRole auditRole) {
        this.auditRole = auditRole;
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
