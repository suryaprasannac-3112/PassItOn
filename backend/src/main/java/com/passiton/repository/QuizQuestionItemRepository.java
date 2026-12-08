package com.passiton.repository;

import com.passiton.model.QuizQuestionItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizQuestionItemRepository extends JpaRepository<QuizQuestionItem, Long> {

    List<QuizQuestionItem> findByTopicId(Long topicId);

    void deleteByTopicId(Long topicId);
}
