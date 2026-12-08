package com.passiton.dto;

public class FlashcardDto {
    private String id;
    private String frontPrompt;
    private String backAnswer;
    private String keyConcept;

    public FlashcardDto() {}

    public FlashcardDto(String id, String frontPrompt, String backAnswer, String keyConcept) {
        this.id = id;
        this.frontPrompt = frontPrompt;
        this.backAnswer = backAnswer;
        this.keyConcept = keyConcept;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFrontPrompt() {
        return frontPrompt;
    }

    public void setFrontPrompt(String frontPrompt) {
        this.frontPrompt = frontPrompt;
    }

    public String getBackAnswer() {
        return backAnswer;
    }

    public void setBackAnswer(String backAnswer) {
        this.backAnswer = backAnswer;
    }

    public String getKeyConcept() {
        return keyConcept;
    }

    public void setKeyConcept(String keyConcept) {
        this.keyConcept = keyConcept;
    }
}
