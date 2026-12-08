package com.passiton.dto;

import com.passiton.model.ItemCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ExchangeVerifyRequest {

    @NotBlank(message = "Verification code is required")
    @Size(min = 6, max = 6, message = "Handover OTP must be exactly 6 digits")
    private String otp;

    @NotNull(message = "Condition grade is required upon physical inspection")
    private ItemCondition conditionGrade;

    @Size(max = 500, message = "Notes cannot exceed 500 characters")
    private String notes;

    private Boolean damageFlag = false;

    public ExchangeVerifyRequest() {
    }

    public ExchangeVerifyRequest(String otp, ItemCondition conditionGrade, String notes, Boolean damageFlag) {
        this.otp = otp;
        this.conditionGrade = conditionGrade;
        this.notes = notes;
        this.damageFlag = damageFlag != null ? damageFlag : false;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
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
}
