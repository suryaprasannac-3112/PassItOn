package com.passiton.service;

import com.passiton.dto.FavoriteResponse;
import com.passiton.model.FavoriteItem;
import com.passiton.model.ResourceItem;
import com.passiton.model.User;
import com.passiton.repository.FavoriteItemRepository;
import com.passiton.repository.ResourceItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FavoriteService {

    private final FavoriteItemRepository favoriteItemRepository;
    private final ResourceItemRepository resourceRepository;
    private final AuthService authService;

    public FavoriteService(FavoriteItemRepository favoriteItemRepository,
                           ResourceItemRepository resourceRepository,
                           AuthService authService) {
        this.favoriteItemRepository = favoriteItemRepository;
        this.resourceRepository = resourceRepository;
        this.authService = authService;
    }

    @Transactional
    public FavoriteResponse addToFavorites(Long resourceId) {
        User user = authService.getCurrentAuthenticatedUser();
        ResourceItem resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found with ID: " + resourceId));

        if (favoriteItemRepository.existsByUserIdAndResourceId(user.getId(), resourceId)) {
            FavoriteItem existing = favoriteItemRepository.findByUserIdAndResourceId(user.getId(), resourceId).orElseThrow();
            return FavoriteResponse.fromEntity(existing);
        }

        FavoriteItem item = new FavoriteItem(user, resource);
        FavoriteItem saved = favoriteItemRepository.save(item);
        return FavoriteResponse.fromEntity(saved);
    }

    @Transactional
    public void removeFromFavorites(Long resourceId) {
        User user = authService.getCurrentAuthenticatedUser();
        favoriteItemRepository.deleteByUserIdAndResourceId(user.getId(), resourceId);
    }

    public List<FavoriteResponse> getMyFavorites() {
        User user = authService.getCurrentAuthenticatedUser();
        return favoriteItemRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(item -> item.getResource() != null && !item.getResource().getIsDeleted())
                .map(FavoriteResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public boolean isResourceFavoritedByCurrentUser(Long resourceId) {
        try {
            User user = authService.getCurrentAuthenticatedUser();
            return favoriteItemRepository.existsByUserIdAndResourceId(user.getId(), resourceId);
        } catch (Exception e) {
            return false;
        }
    }

    public long getFavoritesCountForUser(Long userId) {
        return favoriteItemRepository.countByUserId(userId);
    }
}
