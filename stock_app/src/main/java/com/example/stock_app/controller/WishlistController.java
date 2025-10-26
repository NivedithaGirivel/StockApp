package com.example.stock_app.controller;

import com.example.stock_app.model.Wishlist;
import com.example.stock_app.service.WishlistService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {
    
    @Autowired
    private WishlistService wishlistService;
    
    private static final String BASE_URL = "https://marketdata.neueda.com/API/StockFeed";
    private final HttpClient client = HttpClient.newHttpClient();
    private final ObjectMapper mapper = new ObjectMapper();
    
    @GetMapping("/{userId}")
    public ResponseEntity<List<Wishlist>> getUserWishlist(@PathVariable String userId) {
        try {
            List<Wishlist> wishlist = wishlistService.getUserWishlist(userId);
            return ResponseEntity.ok(wishlist);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{userId}/live-data")
    public ResponseEntity<List<Map<String, Object>>> getWishlistWithLiveData(@PathVariable String userId) {
        try {
            List<Wishlist> wishlist = wishlistService.getUserWishlist(userId);
            List<Map<String, Object>> enrichedWishlist = new ArrayList<>();
            
            for (Wishlist item : wishlist) {
                Map<String, Object> enrichedItem = new HashMap<>();
                enrichedItem.put("id", item.getId());
                enrichedItem.put("symbol", item.getSymbol());
                enrichedItem.put("companyName", item.getCompanyName());
                enrichedItem.put("addedDate", item.getAddedDate());
                
                // Fetch live price
                try {
                    HttpRequest priceReq = HttpRequest.newBuilder()
                            .uri(URI.create(BASE_URL + "/GetStockPricesForSymbol/" + item.getSymbol()))
                            .build();
                    HttpResponse<String> priceRes = client.send(priceReq, HttpResponse.BodyHandlers.ofString());
                    List<Map<String, Object>> priceList = mapper.readValue(priceRes.body(), List.class);
                    
                    if (!priceList.isEmpty()) {
                        enrichedItem.put("currentPrice", priceList.get(0).get("price"));
                        enrichedItem.put("priceTime", priceList.get(0).get("time"));
                    } else {
                        enrichedItem.put("currentPrice", null);
                        enrichedItem.put("priceTime", null);
                    }
                } catch (Exception e) {
                    enrichedItem.put("currentPrice", null);
                    enrichedItem.put("priceTime", null);
                }
                
                enrichedWishlist.add(enrichedItem);
            }
            
            return ResponseEntity.ok(enrichedWishlist);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping
    public ResponseEntity<?> addToWishlist(@RequestBody Map<String, String> request) {
        try {
            String userId = request.get("userId");
            String symbol = request.get("symbol");
            String companyName = request.get("companyName");
            
            if (userId == null || symbol == null) {
                return ResponseEntity.badRequest().body("userId and symbol are required");
            }
            
            Wishlist wishlist = wishlistService.addToWishlist(userId, symbol, companyName);
            return ResponseEntity.ok(wishlist);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error adding to wishlist");
        }
    }
    
    @DeleteMapping("/{userId}/{symbol}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable String userId, @PathVariable String symbol) {
        try {
            wishlistService.removeFromWishlist(userId, symbol);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error removing from wishlist");
        }
    }
    
    @GetMapping("/{userId}/check/{symbol}")
    public ResponseEntity<Map<String, Boolean>> checkInWishlist(@PathVariable String userId, @PathVariable String symbol) {
        try {
            boolean inWishlist = wishlistService.isInWishlist(userId, symbol);
            return ResponseEntity.ok(Map.of("inWishlist", inWishlist));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

