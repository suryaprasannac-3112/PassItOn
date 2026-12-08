package com.passiton.dto;

public class StudentDashboardResponse {

    private long totalListedResources;
    private long activeExchangeRequests;
    private long resourcesCurrentlyBorrowed;
    private long overdueResources;
    private long completedExchanges;
    private long wishlistCount;
    private long unreadNotifications;
    private double averageRating;
    private double reputationScore;

    public StudentDashboardResponse() {
    }

    public long getTotalListedResources() {
        return totalListedResources;
    }

    public void setTotalListedResources(long totalListedResources) {
        this.totalListedResources = totalListedResources;
    }

    public long getActiveExchangeRequests() {
        return activeExchangeRequests;
    }

    public void setActiveExchangeRequests(long activeExchangeRequests) {
        this.activeExchangeRequests = activeExchangeRequests;
    }

    public long getResourcesCurrentlyBorrowed() {
        return resourcesCurrentlyBorrowed;
    }

    public void setResourcesCurrentlyBorrowed(long resourcesCurrentlyBorrowed) {
        this.resourcesCurrentlyBorrowed = resourcesCurrentlyBorrowed;
    }

    public long getOverdueResources() {
        return overdueResources;
    }

    public void setOverdueResources(long overdueResources) {
        this.overdueResources = overdueResources;
    }

    public long getCompletedExchanges() {
        return completedExchanges;
    }

    public void setCompletedExchanges(long completedExchanges) {
        this.completedExchanges = completedExchanges;
    }

    public long getWishlistCount() {
        return wishlistCount;
    }

    public void setWishlistCount(long wishlistCount) {
        this.wishlistCount = wishlistCount;
    }

    public long getUnreadNotifications() {
        return unreadNotifications;
    }

    public void setUnreadNotifications(long unreadNotifications) {
        this.unreadNotifications = unreadNotifications;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public double getReputationScore() {
        return reputationScore;
    }

    public void setReputationScore(double reputationScore) {
        this.reputationScore = reputationScore;
    }
}
