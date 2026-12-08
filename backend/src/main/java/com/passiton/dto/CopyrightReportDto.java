package com.passiton.dto;

import com.passiton.model.CopyrightReport;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CopyrightReportDto {

    @NotNull(message = "Resource item ID is required")
    private Long resourceItemId;

    @NotBlank(message = "Your name is required")
    @Size(max = 100)
    private String reporterName;

    @NotBlank(message = "Contact email is required")
    @Email(message = "Please provide a valid email format")
    @Size(max = 120)
    private String reporterEmail;

    @NotNull(message = "Infringement type must be selected")
    private CopyrightReport.InfringementType infringementType;

    @NotBlank(message = "Please detail the copyright violation or unauthorized academic content")
    @Size(min = 20, max = 2000, message = "Details must be between 20 and 2000 characters")
    private String details;

    @NotNull(message = "You must confirm the good faith declaration")
    @AssertTrue(message = "You must declare that this report is made in good faith under academic honor principles")
    private Boolean declaredUnderHonor;

    public CopyrightReportDto() {}

    public Long getResourceItemId() {
        return resourceItemId;
    }

    public void setResourceItemId(Long resourceItemId) {
        this.resourceItemId = resourceItemId;
    }

    public String getReporterName() {
        return reporterName;
    }

    public void setReporterName(String reporterName) {
        this.reporterName = reporterName;
    }

    public String getReporterEmail() {
        return reporterEmail;
    }

    public void setReporterEmail(String reporterEmail) {
        this.reporterEmail = reporterEmail;
    }

    public CopyrightReport.InfringementType getInfringementType() {
        return infringementType;
    }

    public void setInfringementType(CopyrightReport.InfringementType infringementType) {
        this.infringementType = infringementType;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public Boolean getDeclaredUnderHonor() {
        return declaredUnderHonor;
    }

    public void setDeclaredUnderHonor(Boolean declaredUnderHonor) {
        this.declaredUnderHonor = declaredUnderHonor;
    }
}
