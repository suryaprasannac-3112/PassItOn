package com.passiton.dto;

import com.passiton.model.BorrowRequest;
import com.passiton.model.BorrowStatus;
import com.passiton.model.ItemCondition;

import java.time.LocalDateTime;

public class BorrowResponse {
    private Long id;
    private Long resourceId;
    private String resourceTitle;
    private String resourceCourseCode;
    private ItemCondition conditionStatus;
    private Long borrowerId;
    private String borrowerName;
    private Integer borrowerTrustScore;
    private Long lenderId;
    private String lenderName;
    private Integer lenderTrustScore;
    private String requestMessage;
    private Integer borrowDays;
    private BorrowStatus status;
    private String handoverOtp; // Visible only to lender/borrower depending on flow
    private String returnOtp;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime approvedAt;
    private LocalDateTime handoverDate;
    private LocalDateTime expectedReturnDate;
    private LocalDateTime actualReturnDate;

    public BorrowResponse() {}

    public static BorrowResponse fromEntity(BorrowRequest req) {
        BorrowResponse dto = new BorrowResponse();
        dto.setId(req.getId());
        if (req.getResourceItem() != null) {
            dto.setResourceId(req.getResourceItem().getId());
            dto.setResourceTitle(req.getResourceItem().getTitle());
            dto.setResourceCourseCode(req.getResourceItem().getCourseCode());
            dto.setConditionStatus(req.getResourceItem().getConditionStatus());
        }
        if (req.getBorrower() != null) {
            dto.setBorrowerId(req.getBorrower().getId());
            dto.setBorrowerName(req.getBorrower().getName());
            dto.setBorrowerTrustScore(req.getBorrower().getTrustScore());
        }
        if (req.getLender() != null) {
            dto.setLenderId(req.getLender().getId());
            dto.setLenderName(req.getLender().getName());
            dto.setLenderTrustScore(req.getLender().getTrustScore());
        }
        dto.setRequestMessage(req.getRequestMessage());
        dto.setBorrowDays(req.getBorrowDays());
        dto.setStatus(req.getStatus());
        dto.setHandoverOtp(req.getHandoverOtp());
        dto.setReturnOtp(req.getReturnOtp());
        dto.setRejectionReason(req.getRejectionReason());
        dto.setCreatedAt(req.getCreatedAt());
        dto.setApprovedAt(req.getApprovedAt());
        dto.setHandoverDate(req.getHandoverDate());
        dto.setExpectedReturnDate(req.getExpectedReturnDate());
        dto.setActualReturnDate(req.getActualReturnDate());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getResourceId() {
        return resourceId;
    }

    public void setResourceId(Long resourceId) {
        this.resourceId = resourceId;
    }

    public String getResourceTitle() {
        return resourceTitle;
    }

    public void setResourceTitle(String resourceTitle) {
        this.resourceTitle = resourceTitle;
    }

    public String getResourceCourseCode() {
        return resourceCourseCode;
    }

    public void setResourceCourseCode(String resourceCourseCode) {
        this.resourceCourseCode = resourceCourseCode;
    }

    public ItemCondition getConditionStatus() {
        return conditionStatus;
    }

    public void setConditionStatus(ItemCondition conditionStatus) {
        this.conditionStatus = conditionStatus;
    }

    public Long getBorrowerId() {
        return borrowerId;
    }

    public void setBorrowerId(Long borrowerId) {
        this.borrowerId = borrowerId;
    }

    public String getBorrowerName() {
        return borrowerName;
    }

    public void setBorrowerName(String borrowerName) {
        this.borrowerName = borrowerName;
    }

    public Integer getBorrowerTrustScore() {
        return borrowerTrustScore;
    }

    public void setBorrowerTrustScore(Integer borrowerTrustScore) {
        this.borrowerTrustScore = borrowerTrustScore;
    }

    public Long getLenderId() {
        return lenderId;
    }

    public void setLenderId(Long lenderId) {
        this.lenderId = lenderId;
    }

    public String getLenderName() {
        return lenderName;
    }

    public void setLenderName(String lenderName) {
        this.lenderName = lenderName;
    }

    public Integer getLenderTrustScore() {
        return lenderTrustScore;
    }

    public void setLenderTrustScore(Integer lenderTrustScore) {
        this.lenderTrustScore = lenderTrustScore;
    }

    public String getRequestMessage() {
        return requestMessage;
    }

    public void setRequestMessage(String requestMessage) {
        this.requestMessage = requestMessage;
    }

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }

    public BorrowStatus getStatus() {
        return status;
    }

    public void setStatus(BorrowStatus status) {
        this.status = status;
    }

    public String getHandoverOtp() {
        return handoverOtp;
    }

    public void setHandoverOtp(String handoverOtp) {
        this.handoverOtp = handoverOtp;
    }

    public String getReturnOtp() {
        return returnOtp;
    }

    public void setReturnOtp(String returnOtp) {
        this.returnOtp = returnOtp;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getApprovedAt() {
        return approvedAt;
    }

    public void setApprovedAt(LocalDateTime approvedAt) {
        this.approvedAt = approvedAt;
    }

    public LocalDateTime getHandoverDate() {
        return handoverDate;
    }

    public void setHandoverDate(LocalDateTime handoverDate) {
        this.handoverDate = handoverDate;
    }

    public LocalDateTime getExpectedReturnDate() {
        return expectedReturnDate;
    }

    public void setExpectedReturnDate(LocalDateTime expectedReturnDate) {
        this.expectedReturnDate = expectedReturnDate;
    }

    public LocalDateTime getActualReturnDate() {
        return actualReturnDate;
    }

    public void setActualReturnDate(LocalDateTime actualReturnDate) {
        this.actualReturnDate = actualReturnDate;
    }
}
