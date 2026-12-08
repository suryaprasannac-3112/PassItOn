package com.passiton.repository;

import com.passiton.model.ExchangeAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExchangeAuditLogRepository extends JpaRepository<ExchangeAuditLog, Long> {
    List<ExchangeAuditLog> findByExchangeProposalIdOrderByCreatedAtAsc(Long exchangeProposalId);
    void deleteByExchangeProposalId(Long exchangeProposalId);
}
