package com.passiton.repository;

import com.passiton.model.FavoriteItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteItemRepository extends JpaRepository<FavoriteItem, Long> {

    List<FavoriteItem> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<FavoriteItem> findByUserIdAndResourceId(Long userId, Long resourceId);

    boolean existsByUserIdAndResourceId(Long userId, Long resourceId);

    void deleteByUserIdAndResourceId(Long userId, Long resourceId);

    long countByUserId(Long userId);

    void deleteByUserId(Long userId);

    List<FavoriteItem> findByResourceId(Long resourceId);
}
