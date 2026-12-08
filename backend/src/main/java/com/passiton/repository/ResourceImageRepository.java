package com.passiton.repository;

import com.passiton.model.ResourceImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceImageRepository extends JpaRepository<ResourceImage, Long> {
    List<ResourceImage> findByResourceItemIdOrderByCreatedAtAsc(Long resourceItemId);
    long countByResourceItemId(Long resourceItemId);
}
