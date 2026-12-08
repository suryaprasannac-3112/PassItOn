package com.passiton.repository;

import com.passiton.model.QuizTopic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizTopicRepository extends JpaRepository<QuizTopic, Long> {

    Optional<QuizTopic> findByTopicKey(String topicKey);

    boolean existsByTopicKey(String topicKey);

    List<QuizTopic> findAllByOrderByCreatedAtDesc();

    @Query("SELECT t FROM QuizTopic t WHERE " +
           "(:department IS NULL OR :department = '' OR LOWER(t.department) = LOWER(:department)) AND " +
           "(:search IS NULL OR :search = '' OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.courseCode) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY t.createdAt DESC")
    List<QuizTopic> searchTopics(@Param("department") String department, @Param("search") String search);
}
