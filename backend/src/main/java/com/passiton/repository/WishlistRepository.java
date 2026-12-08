package com.passiton.repository;

import com.passiton.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndResourceId(Long userId, Long resourceId);
    Optional<WishlistItem> findByUserIdAndResourceId(Long userId, Long resourceId);
    void deleteByUserIdAndResourceId(Long userId, Long resourceId);
    void deleteByUserId(Long userId);
    List<WishlistItem> findByResourceId(Long resourceId);
    long countByUserId(Long userId);
}
