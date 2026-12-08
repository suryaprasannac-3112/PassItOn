package com.passiton.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.passiton.dto.QuizQuestion;
import jakarta.persistence.*;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "quiz_question_items")
public class QuizQuestionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "topic_id", nullable = false)
    @JsonBackReference
    private QuizTopic topic;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(nullable = false, length = 500)
    private String optionA;

    @Column(nullable = false, length = 500)
    private String optionB;

    @Column(nullable = false, length = 500)
    private String optionC;

    @Column(nullable = false, length = 500)
    private String optionD;

    @Column(nullable = false)
    private Integer correctIndex = 0; // 0 for A, 1 for B, 2 for C, 3 for D

    @Column(columnDefinition = "TEXT")
    private String explanation;

    public QuizQuestionItem() {
    }

    public QuizQuestionItem(QuizTopic topic, String questionText, String optionA, String optionB,
                            String optionC, String optionD, Integer correctIndex, String explanation) {
        this.topic = topic;
        this.questionText = questionText;
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctIndex = correctIndex;
        this.explanation = explanation;
    }

    public QuizQuestion toDto() {
        List<String> options = Arrays.asList(
                optionA != null ? optionA : "",
                optionB != null ? optionB : "",
                optionC != null ? optionC : "",
                optionD != null ? optionD : ""
        );
        return new QuizQuestion(
                String.valueOf(id != null ? id : System.currentTimeMillis()),
                questionText,
                options,
                correctIndex != null ? correctIndex : 0,
                explanation != null ? explanation : "Correct academic evaluation."
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public QuizTopic getTopic() {
        return topic;
    }

    public void setTopic(QuizTopic topic) {
        this.topic = topic;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getOptionA() {
        return optionA;
    }

    public void setOptionA(String optionA) {
        this.optionA = optionA;
    }

    public String getOptionB() {
        return optionB;
    }

    public void setOptionB(String optionB) {
        this.optionB = optionB;
    }

    public String getOptionC() {
        return optionC;
    }

    public void setOptionC(String optionC) {
        this.optionC = optionC;
    }

    public String getOptionD() {
        return optionD;
    }

    public void setOptionD(String optionD) {
        this.optionD = optionD;
    }

    public Integer getCorrectIndex() {
        return correctIndex;
    }

    public void setCorrectIndex(Integer correctIndex) {
        this.correctIndex = correctIndex;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
