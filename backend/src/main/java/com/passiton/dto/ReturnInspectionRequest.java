package com.passiton.dto;

import com.passiton.model.ItemCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ReturnInspectionRequest {

    @NotBlank(message = "Return confirmation OTP is required")
    @Size(min = 6, max = 6, message = "OTP must be 6 digits")
    private String returnOtp;

    @NotNull(message = "Returned item condition grade is required")
    private ItemCondition conditionGrade;

    private String notes;

    private Boolean damageFlag = false;

    public ReturnInspectionRequest() {}

    public String getReturnOtp() {
        return returnOtp;
    }

    public void setReturnOtp(String returnOtp) {
        this.returnOtp = returnOtp;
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
