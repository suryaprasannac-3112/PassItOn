package com.passiton.dto;

import com.passiton.model.ItemCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ExchangeProposalDto {

    @NotNull(message = "Target item ID is required")
    private Long targetItemId;

    @NotBlank(message = "Offered item title is required")
    @Size(max = 200)
    private String offeredTitle;

    @NotBlank(message = "Please describe the item you want to trade in exchange")
    @Size(max = 1000)
    private String offeredDescription;

    @NotNull(message = "Condition of your item is required")
    private ItemCondition offeredCondition;

    private Integer borrowDays = 7;

    private java.time.LocalDateTime dueDate;

    @Size(max = 200, message = "Preferred meetup note must not exceed 200 characters")
    private String meetingLocation;

    public ExchangeProposalDto() {}

    public Long getTargetItemId() {
        return targetItemId;
    }

    public void setTargetItemId(Long targetItemId) {
        this.targetItemId = targetItemId;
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

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }

    public java.time.LocalDateTime getDueDate() {
        return dueDate;
    }

    public void setDueDate(java.time.LocalDateTime dueDate) {
        this.dueDate = dueDate;
    }

    public String getMeetingLocation() {
        return meetingLocation;
    }

    public void setMeetingLocation(String meetingLocation) {
        this.meetingLocation = meetingLocation;
    }
}
