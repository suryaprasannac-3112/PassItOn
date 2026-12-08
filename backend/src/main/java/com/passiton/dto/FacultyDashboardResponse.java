package com.passiton.dto;

import java.util.List;

public class FacultyDashboardResponse {

    private long resourcesWaitingVerification;
    private long activeExchanges;
    private long departmentResourceCount;
    private long openReports;
    private long overdueExchanges;
    private List<ExchangeResponse> recentActivity;

    public FacultyDashboardResponse() {
    }

    public long getResourcesWaitingVerification() {
        return resourcesWaitingVerification;
    }

    public void setResourcesWaitingVerification(long resourcesWaitingVerification) {
        this.resourcesWaitingVerification = resourcesWaitingVerification;
    }

    public long getActiveExchanges() {
        return activeExchanges;
    }

    public void setActiveExchanges(long activeExchanges) {
        this.activeExchanges = activeExchanges;
    }

    public long getDepartmentResourceCount() {
        return departmentResourceCount;
    }

    public void setDepartmentResourceCount(long departmentResourceCount) {
        this.departmentResourceCount = departmentResourceCount;
    }

    public long getOpenReports() {
        return openReports;
    }

    public void setOpenReports(long openReports) {
        this.openReports = openReports;
    }

    public long getOverdueExchanges() {
        return overdueExchanges;
    }

    public void setOverdueExchanges(long overdueExchanges) {
        this.overdueExchanges = overdueExchanges;
    }

    public List<ExchangeResponse> getRecentActivity() {
        return recentActivity;
    }

    public void setRecentActivity(List<ExchangeResponse> recentActivity) {
        this.recentActivity = recentActivity;
    }
}
