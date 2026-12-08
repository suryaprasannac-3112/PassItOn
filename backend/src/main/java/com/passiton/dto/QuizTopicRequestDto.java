package com.passiton.dto;

import com.passiton.model.QuizTopicRequest;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public class QuizTopicRequestDto {

    private Long id;
    private Long requesterId;
    private String requesterName;
    private String requesterEmail;
    private String requesterRollNumber;
    private String department;

    @NotBlank(message = "Topic title is required")
    private String topicTitle;

    private String courseCode;

    @NotBlank(message = "Please describe the questions or concepts you would like added")
    private String studentQuestions;

    private String difficulty;
    private String status;
    private String facultyNotes;
    private String fulfilledByName;
    private Long createdTopicId;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;

    public QuizTopicRequestDto() {
    }

    public static QuizTopicRequestDto fromEntity(QuizTopicRequest entity) {
        if (entity == null) return null;
        QuizTopicRequestDto dto = new QuizTopicRequestDto();
        dto.setId(entity.getId());
        dto.setRequesterId(entity.getRequesterId());
        dto.setRequesterName(entity.getRequesterName());
        dto.setRequesterEmail(entity.getRequesterEmail());
        dto.setRequesterRollNumber(entity.getRequesterRollNumber());
        dto.setDepartment(entity.getDepartment());
        dto.setTopicTitle(entity.getTopicTitle());
        dto.setCourseCode(entity.getCourseCode());
        dto.setStudentQuestions(entity.getStudentQuestions());
        dto.setDifficulty(entity.getDifficulty());
        dto.setStatus(entity.getStatus());
        dto.setFacultyNotes(entity.getFacultyNotes());
        dto.setFulfilledByName(entity.getFulfilledByName());
        dto.setCreatedTopicId(entity.getCreatedTopicId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setResolvedAt(entity.getResolvedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRequesterId() {
        return requesterId;
    }

    public void setRequesterId(Long requesterId) {
        this.requesterId = requesterId;
    }

    public String getRequesterName() {
        return requesterName;
    }

    public void setRequesterName(String requesterName) {
        this.requesterName = requesterName;
    }

    public String getRequesterEmail() {
        return requesterEmail;
    }

    public void setRequesterEmail(String requesterEmail) {
        this.requesterEmail = requesterEmail;
    }

    public String getRequesterRollNumber() {
        return requesterRollNumber;
    }

    public void setRequesterRollNumber(String requesterRollNumber) {
        this.requesterRollNumber = requesterRollNumber;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getTopicTitle() {
        return topicTitle;
    }

    public void setTopicTitle(String topicTitle) {
        this.topicTitle = topicTitle;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getStudentQuestions() {
        return studentQuestions;
    }

    public void setStudentQuestions(String studentQuestions) {
        this.studentQuestions = studentQuestions;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getFacultyNotes() {
        return facultyNotes;
    }

    public void setFacultyNotes(String facultyNotes) {
        this.facultyNotes = facultyNotes;
    }

    public String getFulfilledByName() {
        return fulfilledByName;
    }

    public void setFulfilledByName(String fulfilledByName) {
        this.fulfilledByName = fulfilledByName;
    }

    public Long getCreatedTopicId() {
        return createdTopicId;
    }

    public void setCreatedTopicId(Long createdTopicId) {
        this.createdTopicId = createdTopicId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }
}
