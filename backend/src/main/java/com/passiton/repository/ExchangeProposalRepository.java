package com.passiton.repository;

import com.passiton.model.ExchangeProposal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface ExchangeProposalRepository extends JpaRepository<ExchangeProposal, Long> {

    List<ExchangeProposal> findByProposerIdOrderByCreatedAtDesc(Long proposerId);

    List<ExchangeProposal> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<ExchangeProposal> findByTargetItemIdOrderByCreatedAtDesc(Long targetItemId);

    long countByProposerIdAndStatus(Long proposerId, ExchangeProposal.ExchangeStatus status);

    long countByOwnerIdAndStatus(Long ownerId, ExchangeProposal.ExchangeStatus status);

    long countByProposerIdAndStatusIn(Long proposerId, Collection<ExchangeProposal.ExchangeStatus> statuses);

    long countByOwnerIdAndStatusIn(Long ownerId, Collection<ExchangeProposal.ExchangeStatus> statuses);

    long countByStatus(ExchangeProposal.ExchangeStatus status);

    long countByStatusIn(Collection<ExchangeProposal.ExchangeStatus> statuses);

    List<ExchangeProposal> findTop10ByOrderByCreatedAtDesc();

    List<ExchangeProposal> findByStatusOrderByCreatedAtDesc(ExchangeProposal.ExchangeStatus status);
}
