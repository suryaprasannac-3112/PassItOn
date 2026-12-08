package com.passiton.repository;

import com.passiton.model.ConditionAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConditionAuditLogRepository extends JpaRepository<ConditionAuditLog, Long> {
    List<ConditionAuditLog> findByBorrowRequestIdOrderByCreatedAtAsc(Long borrowRequestId);
}
