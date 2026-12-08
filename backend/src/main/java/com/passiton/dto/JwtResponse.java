package com.passiton.dto;

import com.passiton.model.Role;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String name;
    private String email;
    private String department;
    private Role role;
    private String college;
    private String semester;
    private String subjects;
    private Integer trustScore;
    private Boolean campusVerified;
    private Boolean marketingConsent;
    private String rollNumber;
    private String employeeId;

    public JwtResponse() {}

    public JwtResponse(String token, Long id, String name, String email, String department, Role role, Integer trustScore, Boolean campusVerified, Boolean marketingConsent) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
        this.department = department;
        this.role = role;
        this.trustScore = trustScore;
        this.campusVerified = campusVerified;
        this.marketingConsent = marketingConsent;
    }

    public JwtResponse(String token, Long id, String name, String email, String department, Role role, Integer trustScore, Boolean campusVerified, Boolean marketingConsent, String college, String semester, String subjects) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
        this.department = department;
        this.role = role;
        this.trustScore = trustScore;
        this.campusVerified = campusVerified;
        this.marketingConsent = marketingConsent;
        this.college = college;
        this.semester = semester;
        this.subjects = subjects;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getCollege() {
        return college;
    }

    public void setCollege(String college) {
        this.college = college;
    }

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }

    public String getSubjects() {
        return subjects;
    }

    public void setSubjects(String subjects) {
        this.subjects = subjects;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Integer getTrustScore() {
        return trustScore;
    }

    public void setTrustScore(Integer trustScore) {
        this.trustScore = trustScore;
    }

    public Boolean getCampusVerified() {
        return campusVerified;
    }

    public void setCampusVerified(Boolean campusVerified) {
        this.campusVerified = campusVerified;
    }

    public Boolean getMarketingConsent() {
        return marketingConsent;
    }

    public void setMarketingConsent(Boolean marketingConsent) {
        this.marketingConsent = marketingConsent;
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
