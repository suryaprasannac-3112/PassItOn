package com.passiton.dto;

import java.util.Map;

public class AdminDashboardResponse {

    private long totalUsers;
    private long totalStudents;
    private long totalFaculty;
    private long totalResources;
    private long activeExchanges;
    private long completedExchanges;
    private long openReports;
    private Map<String, Long> resourceCategories;
    private Map<String, Long> departmentStatistics;

    public AdminDashboardResponse() {
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalFaculty() {
        return totalFaculty;
    }

    public void setTotalFaculty(long totalFaculty) {
        this.totalFaculty = totalFaculty;
    }

    public long getTotalResources() {
        return totalResources;
    }

    public void setTotalResources(long totalResources) {
        this.totalResources = totalResources;
    }

    public long getActiveExchanges() {
        return activeExchanges;
    }

    public void setActiveExchanges(long activeExchanges) {
        this.activeExchanges = activeExchanges;
    }

    public long getCompletedExchanges() {
        return completedExchanges;
    }

    public void setCompletedExchanges(long completedExchanges) {
        this.completedExchanges = completedExchanges;
    }

    public long getOpenReports() {
        return openReports;
    }

    public void setOpenReports(long openReports) {
        this.openReports = openReports;
    }

    public Map<String, Long> getResourceCategories() {
        return resourceCategories;
    }

    public void setResourceCategories(Map<String, Long> resourceCategories) {
        this.resourceCategories = resourceCategories;
    }

    public Map<String, Long> getDepartmentStatistics() {
        return departmentStatistics;
    }

    public void setDepartmentStatistics(Map<String, Long> departmentStatistics) {
        this.departmentStatistics = departmentStatistics;
    }
}
