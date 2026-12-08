package com.passiton.dto;

import com.passiton.model.Role;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 100)
    private String name;

    @NotBlank(message = "Campus email is required")
    @Email(message = "Please provide a valid email format")
    @Size(max = 120)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Department is required")
    @Size(max = 100)
    private String department;

    private Role role = Role.ROLE_STUDENT;

    private Boolean isFaculty = false;

    @Size(max = 50, message = "Roll number must not exceed 50 characters")
    private String rollNumber;

    @Size(max = 50, message = "Employee ID must not exceed 50 characters")
    private String employeeId;

    @NotNull(message = "You must read and accept the Terms & Conditions and Privacy Policy")
    @AssertTrue(message = "You must accept the Terms & Conditions and Privacy Policy to proceed")
    private Boolean termsAccepted;

    private Boolean marketingConsent = false;

    public RegisterRequest() {}

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Boolean getTermsAccepted() {
        return termsAccepted;
    }

    public void setTermsAccepted(Boolean termsAccepted) {
        this.termsAccepted = termsAccepted;
    }

    public Boolean getMarketingConsent() {
        return marketingConsent;
    }

    public void setMarketingConsent(Boolean marketingConsent) {
        this.marketingConsent = marketingConsent;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Boolean getIsFaculty() {
        return isFaculty;
    }

    public void setIsFaculty(Boolean isFaculty) {
        this.isFaculty = isFaculty;
    }

    public void setFaculty(Boolean faculty) {
        this.isFaculty = faculty;
    }

    public boolean checkIsFaculty() {
        if (Boolean.TRUE.equals(isFaculty)) {
            return true;
        }
        if (role != null && role == Role.ROLE_FACULTY) {
            return true;
        }
        return false;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }
}
