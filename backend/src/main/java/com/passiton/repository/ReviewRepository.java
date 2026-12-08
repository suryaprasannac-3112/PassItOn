package com.passiton.repository;

import com.passiton.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByResourceItemIdOrderByCreatedAtDesc(Long resourceItemId);
    boolean existsByResourceItemIdAndUserId(Long resourceItemId, Long userId);
    void deleteByUserId(Long userId);
}
