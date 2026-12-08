package com.passiton.repository;

import com.passiton.model.Report;
import com.passiton.model.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status);

    List<Report> findAllByOrderByCreatedAtDesc();

    long countByStatus(ReportStatus status);

    long countByReportedUserIdAndStatus(Long reportedUserId, ReportStatus status);

    long countByReportedUserId(Long reportedUserId);

    long countByReportedResourceId(Long reportedResourceId);

    List<Report> findByReportedUserId(Long reportedUserId);

    List<Report> findByReporterId(Long reporterId);

    boolean existsByReporterIdAndReportedResourceIdAndStatusIn(Long reporterId, Long resourceId, Collection<ReportStatus> statuses);

    boolean existsByReporterIdAndReportedUserIdAndStatusIn(Long reporterId, Long reportedUserId, Collection<ReportStatus> statuses);
}
