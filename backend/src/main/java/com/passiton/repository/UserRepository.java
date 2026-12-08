package com.passiton.repository;

import com.passiton.model.Role;
import com.passiton.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);
    long countByRole(Role role);
    long countByIsCampusVerified(Boolean isCampusVerified);
    java.util.List<User> findAllByOrderByCreatedAtDesc();
    java.util.List<User> findByRole(Role role);
}
