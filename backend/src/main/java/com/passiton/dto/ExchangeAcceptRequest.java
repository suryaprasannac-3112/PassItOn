package com.passiton.dto;

import jakarta.validation.constraints.Size;

public class ExchangeAcceptRequest {

    @Size(max = 200, message = "Meeting location must not exceed 200 characters")
    private String meetingLocation;

    @Size(max = 200, message = "Message must not exceed 200 characters")
    private String message;

    public ExchangeAcceptRequest() {
    }

    public ExchangeAcceptRequest(String meetingLocation) {
        this.meetingLocation = meetingLocation;
    }

    public String getMeetingLocation() {
        if (meetingLocation != null && !meetingLocation.trim().isEmpty()) {
            return meetingLocation.trim();
        }
        if (message != null && !message.trim().isEmpty()) {
            return message.trim();
        }
        return null;
    }

    public void setMeetingLocation(String meetingLocation) {
        this.meetingLocation = meetingLocation;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
