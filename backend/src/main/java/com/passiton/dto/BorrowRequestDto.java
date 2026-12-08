package com.passiton.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BorrowRequestDto {

    @NotNull(message = "Resource item ID is required")
    private Long resourceItemId;

    @NotNull(message = "Borrow duration is required")
    @Min(value = 1, message = "Borrow period must be at least 1 day")
    @Max(value = 60, message = "Borrow period cannot exceed 60 days")
    private Integer borrowDays;

    @Size(max = 500, message = "Message must not exceed 500 characters")
    private String requestMessage;

    public BorrowRequestDto() {}

    public Long getResourceItemId() {
        return resourceItemId;
    }

    public void setResourceItemId(Long resourceItemId) {
        this.resourceItemId = resourceItemId;
    }

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }

    public String getRequestMessage() {
        return requestMessage;
    }

    public void setRequestMessage(String requestMessage) {
        this.requestMessage = requestMessage;
    }
}
