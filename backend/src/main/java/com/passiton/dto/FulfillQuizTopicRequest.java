package com.passiton.dto;

import java.util.ArrayList;
import java.util.List;

public class FulfillQuizTopicRequest {

    private String facultyNotes;
    private String title;
    private String courseCode;
    private String difficulty;
    private List<QuestionInput> questions = new ArrayList<>();

    public FulfillQuizTopicRequest() {
    }

    public static class QuestionInput {
        private String questionText;
        private String optionA;
        private String optionB;
        private String optionC;
        private String optionD;
        private Integer correctIndex;
        private String explanation;

        public QuestionInput() {}

        public QuestionInput(String questionText, String optionA, String optionB, String optionC, String optionD, Integer correctIndex, String explanation) {
            this.questionText = questionText;
            this.optionA = optionA;
            this.optionB = optionB;
            this.optionC = optionC;
            this.optionD = optionD;
            this.correctIndex = correctIndex;
            this.explanation = explanation;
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

    public String getFacultyNotes() {
        return facultyNotes;
    }

    public void setFacultyNotes(String facultyNotes) {
        this.facultyNotes = facultyNotes;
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

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public List<QuestionInput> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionInput> questions) {
        this.questions = questions;
    }
}
