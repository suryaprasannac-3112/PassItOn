package com.passiton.dto;

import com.passiton.model.QuizTopic;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class QuizTopicDetailResponse {

    private Long id;
    private String topicKey;
    private String title;
    private String courseCode;
    private String department;
    private String description;
    private String difficulty;
    private Integer estimatedMinutes;
    private String createdByName;
    private LocalDateTime createdAt;
    private List<QuizQuestion> questions = new ArrayList<>();

    public QuizTopicDetailResponse() {
    }

    public static QuizTopicDetailResponse fromEntity(QuizTopic topic) {
        if (topic == null) return null;
        QuizTopicDetailResponse dto = new QuizTopicDetailResponse();
        dto.setId(topic.getId());
        dto.setTopicKey(topic.getTopicKey());
        dto.setTitle(topic.getTitle());
        dto.setCourseCode(topic.getCourseCode());
        dto.setDepartment(topic.getDepartment());
        dto.setDescription(topic.getDescription());
        dto.setDifficulty(topic.getDifficulty());
        dto.setEstimatedMinutes(topic.getEstimatedMinutes());
        dto.setCreatedByName(topic.getCreatedByName());
        dto.setCreatedAt(topic.getCreatedAt());
        if (topic.getQuestions() != null) {
            dto.setQuestions(topic.getQuestions().stream()
                    .map(com.passiton.model.QuizQuestionItem::toDto)
                    .collect(Collectors.toList()));
        }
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

    public List<QuizQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuizQuestion> questions) {
        this.questions = questions;
    }
}
