package com.passiton.dto;

import com.passiton.model.ExchangeProposal;
import com.passiton.model.ItemCondition;

import java.time.LocalDateTime;

public class ExchangeResponse {
    private Long id;
    private Long targetItemId;
    private String targetItemTitle;
    private ItemCondition targetItemCondition;
    private Long proposerId;
    private String proposerName;
    private Integer proposerTrustScore;
    private Long ownerId;
    private String ownerName;
    private Integer ownerTrustScore;
    private String offeredTitle;
    private String offeredDescription;
    private ItemCondition offeredCondition;
    private ExchangeProposal.ExchangeStatus status;
    private String ownerHandoverOtp;
    private String proposerHandoverOtp;
    private Boolean ownerConfirmed;
    private Boolean proposerConfirmed;
    private String meetingLocation;
    private String rejectionReason;
    private String cancellationReason;
    private LocalDateTime acceptedAt;
    private LocalDateTime borrowedAt;
    private LocalDateTime dueDate;
    private LocalDateTime returnedAt;
    private Boolean isOverdue;
    private String qrVerificationToken;
    private Boolean qrTokenUsed;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;

    public ExchangeResponse() {}

    public static ExchangeResponse fromEntity(ExchangeProposal ep) {
        ExchangeResponse dto = new ExchangeResponse();
        dto.setId(ep.getId());
        if (ep.getTargetItem() != null) {
            dto.setTargetItemId(ep.getTargetItem().getId());
            dto.setTargetItemTitle(ep.getTargetItem().getTitle());
            dto.setTargetItemCondition(ep.getTargetItem().getConditionStatus());
        }
        if (ep.getProposer() != null) {
            dto.setProposerId(ep.getProposer().getId());
            dto.setProposerName(ep.getProposer().getName());
            dto.setProposerTrustScore(ep.getProposer().getTrustScore());
        }
        if (ep.getOwner() != null) {
            dto.setOwnerId(ep.getOwner().getId());
            dto.setOwnerName(ep.getOwner().getName());
            dto.setOwnerTrustScore(ep.getOwner().getTrustScore());
        }
        dto.setOfferedTitle(ep.getOfferedTitle());
        dto.setOfferedDescription(ep.getOfferedDescription());
        dto.setOfferedCondition(ep.getOfferedCondition());
        dto.setStatus(ep.getStatus());
        dto.setOwnerHandoverOtp(ep.getOwnerHandoverOtp());
        dto.setProposerHandoverOtp(ep.getProposerHandoverOtp());
        dto.setOwnerConfirmed(ep.getOwnerConfirmed());
        dto.setProposerConfirmed(ep.getProposerConfirmed());
        dto.setMeetingLocation(ep.getMeetingLocation());
        dto.setRejectionReason(ep.getRejectionReason());
        dto.setCancellationReason(ep.getCancellationReason());
        dto.setAcceptedAt(ep.getAcceptedAt());
        dto.setBorrowedAt(ep.getBorrowedAt());
        dto.setDueDate(ep.getDueDate());
        dto.setReturnedAt(ep.getReturnedAt());
        dto.setIsOverdue(ep.isOverdue());
        dto.setQrVerificationToken(ep.getQrVerificationToken());
        dto.setQrTokenUsed(ep.getQrTokenUsed());
        dto.setCompletedAt(ep.getCompletedAt());
        dto.setCreatedAt(ep.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTargetItemId() {
        return targetItemId;
    }

    public void setTargetItemId(Long targetItemId) {
        this.targetItemId = targetItemId;
    }

    public String getTargetItemTitle() {
        return targetItemTitle;
    }

    public void setTargetItemTitle(String targetItemTitle) {
        this.targetItemTitle = targetItemTitle;
    }

    public ItemCondition getTargetItemCondition() {
        return targetItemCondition;
    }

    public void setTargetItemCondition(ItemCondition targetItemCondition) {
        this.targetItemCondition = targetItemCondition;
    }

    public Long getProposerId() {
        return proposerId;
    }

    public void setProposerId(Long proposerId) {
        this.proposerId = proposerId;
    }

    public String getProposerName() {
        return proposerName;
    }

    public void setProposerName(String proposerName) {
        this.proposerName = proposerName;
    }

    public Integer getProposerTrustScore() {
        return proposerTrustScore;
    }

    public void setProposerTrustScore(Integer proposerTrustScore) {
        this.proposerTrustScore = proposerTrustScore;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public Integer getOwnerTrustScore() {
        return ownerTrustScore;
    }

    public void setOwnerTrustScore(Integer ownerTrustScore) {
        this.ownerTrustScore = ownerTrustScore;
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

    public ExchangeProposal.ExchangeStatus getStatus() {
        return status;
    }

    public void setStatus(ExchangeProposal.ExchangeStatus status) {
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
        this.ownerConfirmed = ownerConfirmed;
    }

    public Boolean getProposerConfirmed() {
        return proposerConfirmed;
    }

    public void setProposerConfirmed(Boolean proposerConfirmed) {
        this.proposerConfirmed = proposerConfirmed;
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

    public Boolean getIsOverdue() {
        return isOverdue;
    }

    public void setIsOverdue(Boolean isOverdue) {
        this.isOverdue = isOverdue;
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

    public boolean isQrTokenUsed() {
        return Boolean.TRUE.equals(qrTokenUsed);
    }

    public void setQrTokenUsed(Boolean qrTokenUsed) {
        this.qrTokenUsed = qrTokenUsed;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
