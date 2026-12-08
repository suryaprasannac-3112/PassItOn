package com.passiton.repository;

import com.passiton.model.CopyrightReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CopyrightReportRepository extends JpaRepository<CopyrightReport, Long> {
    List<CopyrightReport> findByStatusOrderByCreatedAtDesc(CopyrightReport.ReportStatus status);
    List<CopyrightReport> findAllByOrderByCreatedAtDesc();
}
