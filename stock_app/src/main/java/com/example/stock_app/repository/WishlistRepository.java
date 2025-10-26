package com.example.stock_app.repository;

import com.example.stock_app.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    
    List<Wishlist> findByUserId(String userId);
    
    Optional<Wishlist> findByUserIdAndSymbol(String userId, String symbol);
    
    void deleteByUserIdAndSymbol(String userId, String symbol);
    
    boolean existsByUserIdAndSymbol(String userId, String symbol);
}

