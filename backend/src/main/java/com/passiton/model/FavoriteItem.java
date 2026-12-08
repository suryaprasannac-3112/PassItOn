package com.passiton.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "favorite_items", uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_resource_favorite", columnNames = {"user_id", "resource_item_id"})
})
public class FavoriteItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "resource_item_id", nullable = false)
    private ResourceItem resource;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public FavoriteItem() {
    }

    public FavoriteItem(User user, ResourceItem resource) {
        this.user = user;
        this.resource = resource;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public ResourceItem getResource() {
        return resource;
    }

    public void setResource(ResourceItem resource) {
        this.resource = resource;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
