package com.passiton.dto;

import com.passiton.model.DiscussionComment;

import java.time.LocalDateTime;

public class CommentResponse {
    private Long id;
    private Long resourceItemId;
    private Long authorId;
    private String authorName;
    private String authorDepartment;
    private String content;
    private Long parentCommentId;
    private LocalDateTime createdAt;

    public CommentResponse() {}

    public static CommentResponse fromEntity(DiscussionComment c) {
        CommentResponse dto = new CommentResponse();
        dto.setId(c.getId());
        if (c.getResourceItem() != null) {
            dto.setResourceItemId(c.getResourceItem().getId());
        }
        if (c.getAuthor() != null) {
            dto.setAuthorId(c.getAuthor().getId());
            dto.setAuthorName(c.getAuthor().getName());
            dto.setAuthorDepartment(c.getAuthor().getDepartment());
        }
        dto.setContent(c.getContent());
        dto.setParentCommentId(c.getParentCommentId());
        dto.setCreatedAt(c.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getResourceItemId() {
        return resourceItemId;
    }

    public void setResourceItemId(Long resourceItemId) {
        this.resourceItemId = resourceItemId;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public void setAuthorId(Long authorId) {
        this.authorId = authorId;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public String getAuthorDepartment() {
        return authorDepartment;
    }

    public void setAuthorDepartment(String authorDepartment) {
        this.authorDepartment = authorDepartment;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getParentCommentId() {
        return parentCommentId;
    }

    public void setParentCommentId(Long parentCommentId) {
        this.parentCommentId = parentCommentId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
