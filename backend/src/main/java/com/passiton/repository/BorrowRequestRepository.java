package com.passiton.repository;

import com.passiton.model.BorrowRequest;
import com.passiton.model.BorrowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BorrowRequestRepository extends JpaRepository<BorrowRequest, Long> {
    List<BorrowRequest> findByBorrowerIdOrderByCreatedAtDesc(Long borrowerId);
    List<BorrowRequest> findByLenderIdOrderByCreatedAtDesc(Long lenderId);
    List<BorrowRequest> findByBorrowerId(Long borrowerId);
    List<BorrowRequest> findByLenderId(Long lenderId);
    List<BorrowRequest> findByResourceItemIdOrderByCreatedAtDesc(Long resourceItemId);
    List<BorrowRequest> findByBorrowerIdAndStatus(Long borrowerId, BorrowStatus status);
}
