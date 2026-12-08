package com.passiton.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "exchange_proposals")
public class ExchangeProposal {

    public enum ExchangeStatus {
        REQUESTED,
        PENDING, // Backwards compatible alias for REQUESTED
        ACCEPTED,
        READY_FOR_EXCHANGE,
        HANDOVER_PENDING, // Backwards compatible alias for READY_FOR_EXCHANGE
        COLLECTED,
        BORROWED,
        RETURN_PENDING,
        RETURNED,
        COMPLETED,
        REJECTED,
        DECLINED, // Backwards compatible alias for REJECTED
        CANCELLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "target_item_id", nullable = false)
    private ResourceItem targetItem;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "proposer_id", nullable = false)
    private User proposer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @NotBlank
    @Column(nullable = false, length = 200)
    private String offeredTitle;

    @Column(columnDefinition = "TEXT")
    private String offeredDescription;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ItemCondition offeredCondition = ItemCondition.GOOD;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ExchangeStatus status = ExchangeStatus.REQUESTED;

    @Column(length = 10)
    private String ownerHandoverOtp;

    @Column(length = 10)
    private String proposerHandoverOtp;

    @Column(nullable = false)
    private Boolean ownerConfirmed = false;

    @Column(nullable = false)
    private Boolean proposerConfirmed = false;

    @Size(max = 200)
    @Column(length = 200)
    private String meetingLocation;

    @Size(max = 250)
    @Column(length = 250)
    private String rejectionReason;

    @Size(max = 250)
    @Column(length = 250)
    private String cancellationReason;

    private LocalDateTime acceptedAt;
    private Integer borrowDays = 14;
    private LocalDateTime borrowedAt;
    private LocalDateTime dueDate;
    private LocalDateTime returnedAt;
    private LocalDateTime completedAt;

    @Column(length = 64)
    private String qrVerificationToken;

    @Column(nullable = false)
    private Boolean qrTokenUsed = false;

    private LocalDateTime qrGeneratedAt;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ExchangeProposal() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ResourceItem getTargetItem() {
        return targetItem;
    }

    public void setTargetItem(ResourceItem targetItem) {
        this.targetItem = targetItem;
    }

    public User getProposer() {
        return proposer;
    }

    public void setProposer(User proposer) {
        this.proposer = proposer;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public String getOfferedTitle() {
        return offeredTitle;
    }

    public void setOfferedTitle(String offeredTitle) {
        this.offeredTitle = offeredTitle;
    }

    public String getOfferedDescription() {
        return offeredDescription;
    }

    public void setOfferedDescription(String offeredDescription) {
        this.offeredDescription = offeredDescription;
    }

    public ItemCondition getOfferedCondition() {
        return offeredCondition;
    }

    public void setOfferedCondition(ItemCondition offeredCondition) {
        this.offeredCondition = offeredCondition;
    }

    public ExchangeStatus getStatus() {
        return status;
    }

    public void setStatus(ExchangeStatus status) {
        this.status = status;
    }

    public String getOwnerHandoverOtp() {
        return ownerHandoverOtp;
    }

    public void setOwnerHandoverOtp(String ownerHandoverOtp) {
        this.ownerHandoverOtp = ownerHandoverOtp;
    }

    public String getProposerHandoverOtp() {
        return proposerHandoverOtp;
    }

    public void setProposerHandoverOtp(String proposerHandoverOtp) {
        this.proposerHandoverOtp = proposerHandoverOtp;
    }

    public Boolean getOwnerConfirmed() {
        return ownerConfirmed;
    }

    public void setOwnerConfirmed(Boolean ownerConfirmed) {
        this.ownerConfirmed = ownerConfirmed != null ? ownerConfirmed : false;
    }

    public Boolean getProposerConfirmed() {
        return proposerConfirmed;
    }

    public void setProposerConfirmed(Boolean proposerConfirmed) {
        this.proposerConfirmed = proposerConfirmed != null ? proposerConfirmed : false;
    }

    public String getMeetingLocation() {
        return meetingLocation;
    }

    public void setMeetingLocation(String meetingLocation) {
        this.meetingLocation = meetingLocation;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getCancellationReason() {
        return cancellationReason;
    }

    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public LocalDateTime getAcceptedAt() {
        return acceptedAt;
    }

    public void setAcceptedAt(LocalDateTime acceptedAt) {
        this.acceptedAt = acceptedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getBorrowedAt() {
        return borrowedAt;
    }

    public void setBorrowedAt(LocalDateTime borrowedAt) {
        this.borrowedAt = borrowedAt;
    }

    public LocalDateTime getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDateTime dueDate) {
        this.dueDate = dueDate;
    }

    public LocalDateTime getReturnedAt() {
        return returnedAt;
    }

    public void setReturnedAt(LocalDateTime returnedAt) {
        this.returnedAt = returnedAt;
    }

    public String getQrVerificationToken() {
        return qrVerificationToken;
    }

    public void setQrVerificationToken(String qrVerificationToken) {
        this.qrVerificationToken = qrVerificationToken;
    }

    public Boolean getQrTokenUsed() {
        return qrTokenUsed;
    }

    public void setQrTokenUsed(Boolean qrTokenUsed) {
        this.qrTokenUsed = qrTokenUsed != null ? qrTokenUsed : false;
    }

    public LocalDateTime getQrGeneratedAt() {
        return qrGeneratedAt;
    }

    public void setQrGeneratedAt(LocalDateTime qrGeneratedAt) {
        this.qrGeneratedAt = qrGeneratedAt;
    }

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }

    public boolean isOverdue() {
        if (dueDate == null) {
            return false;
        }
        if (returnedAt != null) {
            return returnedAt.isAfter(dueDate);
        }
        return LocalDateTime.now().isAfter(dueDate) &&
                (status == ExchangeStatus.BORROWED || status == ExchangeStatus.RETURN_PENDING);
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
