package com.passiton.service;

import com.passiton.model.AuditLog;
import com.passiton.model.User;
import com.passiton.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AuditLog recordAction(User actor, String action, String entityType, Long entityId, String metadata) {
        try {
            AuditLog auditLog = new AuditLog(actor, action, entityType, entityId, metadata);
            return auditLogRepository.save(auditLog);
        } catch (Exception e) {
            log.error("Failed to record audit log: action={}, entityType={}, entityId={}", action, entityType, entityId, e);
            return null;
        }
    }

    public List<AuditLog> getLogsByEntity(String entityType, Long entityId) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc(entityType, entityId);
    }

    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }
}
