package com.passiton.dto;

import com.passiton.model.VerificationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ResourceVerifyRequest {

    @NotNull(message = "Verification status is required (APPROVED or REJECTED)")
    private VerificationStatus status;

    @Size(max = 1000, message = "Feedback notes cannot exceed 1000 characters")
    private String notes;

    public ResourceVerifyRequest() {
    }

    public ResourceVerifyRequest(VerificationStatus status, String notes) {
        this.status = status;
        this.notes = notes;
    }

    public VerificationStatus getStatus() {
        return status;
    }

    public void setStatus(VerificationStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
