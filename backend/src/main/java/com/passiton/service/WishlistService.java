package com.passiton.service;

import com.passiton.dto.WishlistResponse;
import com.passiton.model.*;
import com.passiton.repository.ResourceItemRepository;
import com.passiton.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ResourceItemRepository resourceRepository;
    private final AuthService authService;
    private final NotificationService notificationService;

    public WishlistService(WishlistRepository wishlistRepository,
                           ResourceItemRepository resourceRepository,
                           AuthService authService,
                           NotificationService notificationService) {
        this.wishlistRepository = wishlistRepository;
        this.resourceRepository = resourceRepository;
        this.authService = authService;
        this.notificationService = notificationService;
    }

    @Transactional
    public WishlistResponse addToWishlist(Long resourceId) {
        User user = authService.getCurrentAuthenticatedUser();
        ResourceItem resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found with ID: " + resourceId));

        if (wishlistRepository.existsByUserIdAndResourceId(user.getId(), resourceId)) {
            WishlistItem existing = wishlistRepository.findByUserIdAndResourceId(user.getId(), resourceId).orElseThrow();
            return WishlistResponse.fromEntity(existing);
        }

        WishlistItem item = new WishlistItem(user, resource);
        WishlistItem saved = wishlistRepository.save(item);
        return WishlistResponse.fromEntity(saved);
    }

    @Transactional
    public void removeFromWishlist(Long resourceId) {
        User user = authService.getCurrentAuthenticatedUser();
        wishlistRepository.deleteByUserIdAndResourceId(user.getId(), resourceId);
    }

    public List<WishlistResponse> getMyWishlist() {
        User user = authService.getCurrentAuthenticatedUser();
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(WishlistResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<WishlistResponse> getMyCourseWishlist() {
        User user = authService.getCurrentAuthenticatedUser();
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(item -> item.getResource() != null && !item.getResource().getIsDeleted() &&
                        (item.getResource().getListingType() == ListingType.PAID_COURSE ||
                         item.getResource().getCategory() == ResourceCategory.ONLINE_COURSE))
                .map(WishlistResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public boolean isResourceWishlistedByCurrentUser(Long resourceId) {
        try {
            User user = authService.getCurrentAuthenticatedUser();
            return wishlistRepository.existsByUserIdAndResourceId(user.getId(), resourceId);
        } catch (Exception e) {
            return false;
        }
    }

    public long getWishlistCountForUser(Long userId) {
        return wishlistRepository.countByUserId(userId);
    }

    @Transactional
    public void notifyWishlistSubscribers(Long resourceId) {
        ResourceItem resource = resourceRepository.findById(resourceId).orElse(null);
        if (resource == null) return;

        List<WishlistItem> wishlistItems = wishlistRepository.findByResourceId(resourceId);
        for (WishlistItem item : wishlistItems) {
            notificationService.sendNotification(
                    item.getUser(),
                    "Wishlist Item Available!",
                    "\"" + resource.getTitle() + "\" in your wishlist is now available for exchange/borrowing.",
                    NotificationType.WISHLIST_AVAILABLE,
                    resource.getId(),
                    "RESOURCE"
            );
        }
    }
}
