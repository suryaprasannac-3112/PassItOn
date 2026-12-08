package com.passiton.service;

import com.passiton.dto.NotificationResponse;
import com.passiton.model.Notification;
import com.passiton.model.NotificationType;
import com.passiton.model.User;
import com.passiton.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final AuthService authService;

    public NotificationService(NotificationRepository notificationRepository, AuthService authService) {
        this.notificationRepository = notificationRepository;
        this.authService = authService;
    }

    @Transactional
    public Notification sendNotification(User recipient, String title, String message,
                                         NotificationType type, Long relatedEntityId, String relatedEntityType) {
        if (recipient == null) {
            log.warn("Cannot send notification without recipient");
            return null;
        }

        Notification notification = new Notification(recipient, title, message, type, relatedEntityId, relatedEntityType);
        Notification saved = notificationRepository.save(notification);

        // Extension hook: future WebSocket or email dispatch can be invoked here asynchronously
        dispatchExternalNotification(saved);

        return saved;
    }

    private void dispatchExternalNotification(Notification notification) {
        log.info("Notification dispatched: recipient={}, type={}, title='{}'",
                notification.getRecipient().getEmail(), notification.getType(), notification.getTitle());
    }

    public Page<NotificationResponse> getMyNotifications(Pageable pageable) {
        User user = authService.getCurrentAuthenticatedUser();
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(NotificationResponse::fromEntity);
    }

    public List<NotificationResponse> getMyRecentNotifications() {
        User user = authService.getCurrentAuthenticatedUser();
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream().map(NotificationResponse::fromEntity).collect(Collectors.toList());
    }

    public long getUnreadCount() {
        User user = authService.getCurrentAuthenticatedUser();
        return notificationRepository.countByRecipientIdAndIsReadFalse(user.getId());
    }

    public long getUnreadCountForUser(Long userId) {
        return notificationRepository.countByRecipientIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId) {
        User user = authService.getCurrentAuthenticatedUser();
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found with ID: " + notificationId));

        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to modify this notification.");
        }

        notification.setRead(true);
        return NotificationResponse.fromEntity(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead() {
        User user = authService.getCurrentAuthenticatedUser();
        notificationRepository.markAllAsReadByRecipientId(user.getId());
    }
}
