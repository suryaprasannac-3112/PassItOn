package com.passiton.dto;

import java.util.List;

public class QuizStudySet {
    private String topic;
    private String courseCode;
    private List<QuizQuestion> questions;
    private List<FlashcardDto> flashcards;

    public QuizStudySet() {}

    public QuizStudySet(String topic, String courseCode, List<QuizQuestion> questions, List<FlashcardDto> flashcards) {
        this.topic = topic;
        this.courseCode = courseCode;
        this.questions = questions;
        this.flashcards = flashcards;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public List<QuizQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuizQuestion> questions) {
        this.questions = questions;
    }

    public List<FlashcardDto> getFlashcards() {
        return flashcards;
    }

    public void setFlashcards(List<FlashcardDto> flashcards) {
        this.flashcards = flashcards;
    }
}
