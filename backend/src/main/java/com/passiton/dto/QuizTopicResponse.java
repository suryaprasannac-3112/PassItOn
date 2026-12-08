package com.passiton.dto;

import com.passiton.model.QuizTopic;

import java.time.LocalDateTime;

public class QuizTopicResponse {

    private Long id;
    private String topicKey;
    private String title;
    private String courseCode;
    private String department;
    private String description;
    private String difficulty;
    private Integer estimatedMinutes;
    private Integer questionCount;
    private String createdByName;
    private LocalDateTime createdAt;

    public QuizTopicResponse() {
    }

    public static QuizTopicResponse fromEntity(QuizTopic topic) {
        if (topic == null) return null;
        QuizTopicResponse dto = new QuizTopicResponse();
        dto.setId(topic.getId());
        dto.setTopicKey(topic.getTopicKey());
        dto.setTitle(topic.getTitle());
        dto.setCourseCode(topic.getCourseCode());
        dto.setDepartment(topic.getDepartment());
        dto.setDescription(topic.getDescription());
        dto.setDifficulty(topic.getDifficulty());
        dto.setEstimatedMinutes(topic.getEstimatedMinutes());
        dto.setQuestionCount(topic.getQuestions() != null ? topic.getQuestions().size() : 0);
        dto.setCreatedByName(topic.getCreatedByName());
        dto.setCreatedAt(topic.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTopicKey() {
        return topicKey;
    }

    public void setTopicKey(String topicKey) {
        this.topicKey = topicKey;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public Integer getEstimatedMinutes() {
        return estimatedMinutes;
    }

    public void setEstimatedMinutes(Integer estimatedMinutes) {
        this.estimatedMinutes = estimatedMinutes;
    }

    public Integer getQuestionCount() {
        return questionCount;
    }

    public void setQuestionCount(Integer questionCount) {
        this.questionCount = questionCount;
    }

    public String getCreatedByName() {
        return createdByName;
    }

    public void setCreatedByName(String createdByName) {
        this.createdByName = createdByName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
