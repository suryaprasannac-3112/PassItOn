package com.passiton.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_topic_requests")
public class QuizTopicRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long requesterId;

    @Column(nullable = false, length = 100)
    private String requesterName;

    @Column(nullable = false, length = 120)
    private String requesterEmail;

    @Column(length = 50)
    private String requesterRollNumber;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(nullable = false, length = 200)
    private String topicTitle;

    @Column(length = 50)
    private String courseCode;

    @Column(columnDefinition = "TEXT")
    private String studentQuestions; // Specific questions or concepts the student is asking to be added

    @Column(length = 30)
    private String difficulty = "INTERMEDIATE";

    @Column(nullable = false, length = 30)
    private String status = "PENDING"; // PENDING, FULFILLED, DECLINED

    @Column(columnDefinition = "TEXT")
    private String facultyNotes;

    @Column(length = 150)
    private String fulfilledByName;

    private Long createdTopicId;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime resolvedAt;

    public QuizTopicRequest() {
    }

    public QuizTopicRequest(Long requesterId, String requesterName, String requesterEmail, String requesterRollNumber,
                            String department, String topicTitle, String courseCode, String studentQuestions, String difficulty) {
        this.requesterId = requesterId;
        this.requesterName = requesterName;
        this.requesterEmail = requesterEmail;
        this.requesterRollNumber = requesterRollNumber;
        this.department = department;
        this.topicTitle = topicTitle;
        this.courseCode = courseCode;
        this.studentQuestions = studentQuestions;
        this.difficulty = difficulty != null ? difficulty : "INTERMEDIATE";
        this.status = "PENDING";
        this.createdAt = LocalDateTime.now();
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
