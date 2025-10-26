package com.example.stock_app.service;

import com.example.stock_app.model.Wishlist;
import com.example.stock_app.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class WishlistService {
    
    @Autowired
    private WishlistRepository wishlistRepository;
    
    public List<Wishlist> getUserWishlist(String userId) {
        return wishlistRepository.findByUserId(userId);
    }
    
    public Wishlist addToWishlist(String userId, String symbol, String companyName) {
        // Check if already exists
        if (wishlistRepository.existsByUserIdAndSymbol(userId, symbol)) {
            throw new RuntimeException("Stock already in wishlist");
        }
        
        Wishlist wishlist = new Wishlist();
        wishlist.setUserId(userId);
        wishlist.setSymbol(symbol);
        wishlist.setCompanyName(companyName);
        
        return wishlistRepository.save(wishlist);
    }
    
    public void removeFromWishlist(String userId, String symbol) {
        Optional<Wishlist> wishlist = wishlistRepository.findByUserIdAndSymbol(userId, symbol);
        if (wishlist.isPresent()) {
            wishlistRepository.delete(wishlist.get());
        } else {
            throw new RuntimeException("Stock not found in wishlist");
        }
    }
    
    public boolean isInWishlist(String userId, String symbol) {
        return wishlistRepository.existsByUserIdAndSymbol(userId, symbol);
    }
}

