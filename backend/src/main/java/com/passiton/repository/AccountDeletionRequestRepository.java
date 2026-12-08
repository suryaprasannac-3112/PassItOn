package com.passiton.repository;

import com.passiton.model.AccountDeletionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountDeletionRequestRepository extends JpaRepository<AccountDeletionRequest, Long> {
    List<AccountDeletionRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<AccountDeletionRequest> findFirstByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);
    List<AccountDeletionRequest> findAllByOrderByCreatedAtDesc();
    List<AccountDeletionRequest> findByStatusOrderByCreatedAtDesc(String status);
    long countByStatus(String status);
}
