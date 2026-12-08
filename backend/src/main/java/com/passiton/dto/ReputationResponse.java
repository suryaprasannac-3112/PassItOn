package com.passiton.dto;

public class ReputationResponse {

    private Long userId;
    private String userName;
    private double averageRating;
    private long numberOfCompletedExchanges;
    private long numberOfRatings;
    private double reputationScore;
    private String calculationExplanation;

    public ReputationResponse() {
    }

    public ReputationResponse(Long userId, String userName, double averageRating,
                              long numberOfCompletedExchanges, long numberOfRatings,
                              double reputationScore, String calculationExplanation) {
        this.userId = userId;
        this.userName = userName;
        this.averageRating = averageRating;
        this.numberOfCompletedExchanges = numberOfCompletedExchanges;
        this.numberOfRatings = numberOfRatings;
        this.reputationScore = reputationScore;
        this.calculationExplanation = calculationExplanation;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public long getNumberOfCompletedExchanges() {
        return numberOfCompletedExchanges;
    }

    public void setNumberOfCompletedExchanges(long numberOfCompletedExchanges) {
        this.numberOfCompletedExchanges = numberOfCompletedExchanges;
    }

    public long getNumberOfRatings() {
        return numberOfRatings;
    }

    public void setNumberOfRatings(long numberOfRatings) {
        this.numberOfRatings = numberOfRatings;
    }

    public double getReputationScore() {
        return reputationScore;
    }

    public void setReputationScore(double reputationScore) {
        this.reputationScore = reputationScore;
    }

    public String getCalculationExplanation() {
        return calculationExplanation;
    }

    public void setCalculationExplanation(String calculationExplanation) {
        this.calculationExplanation = calculationExplanation;
    }
}
