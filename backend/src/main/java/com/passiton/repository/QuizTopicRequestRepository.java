package com.passiton.repository;

import com.passiton.model.QuizTopicRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizTopicRequestRepository extends JpaRepository<QuizTopicRequest, Long> {

    List<QuizTopicRequest> findAllByOrderByCreatedAtDesc();

    List<QuizTopicRequest> findByStatusOrderByCreatedAtDesc(String status);

    List<QuizTopicRequest> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);

    long countByStatus(String status);
}
