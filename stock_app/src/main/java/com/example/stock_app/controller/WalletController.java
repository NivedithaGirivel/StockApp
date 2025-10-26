package com.example.stock_app.controller;

import com.example.stock_app.model.Wallet;
import com.example.stock_app.model.WalletTransaction;
import com.example.stock_app.service.WalletService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@CrossOrigin(origins = "*")
public class WalletController {
    
    @Autowired
    private WalletService walletService;
    
    @GetMapping("/{userId}")
    public ResponseEntity<Wallet> getWallet(@PathVariable String userId) {
        try {
            Wallet wallet = walletService.getOrCreateWallet(userId);
            return ResponseEntity.ok(wallet);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{userId}/balance")
    public ResponseEntity<Map<String, BigDecimal>> getBalance(@PathVariable String userId) {
        try {
            BigDecimal balance = walletService.getBalance(userId);
            return ResponseEntity.ok(Map.of("balance", balance));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping("/deposit")
    public ResponseEntity<?> addFunds(@RequestBody Map<String, Object> request) {
        try {
            String userId = (String) request.get("userId");
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            String description = (String) request.get("description");
            
            if (userId == null || amount == null) {
                return ResponseEntity.badRequest().body("userId and amount are required");
            }
            
            Wallet wallet = walletService.addFunds(userId, amount, description);
            return ResponseEntity.ok(wallet);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error adding funds");
        }
    }
    
    @PostMapping("/purchase")
    public ResponseEntity<?> purchaseStock(@RequestBody Map<String, Object> request) {
        try {
            String userId = (String) request.get("userId");
            String symbol = (String) request.get("symbol");
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            Integer quantity = Integer.parseInt(request.get("quantity").toString());
            
            if (userId == null || symbol == null || amount == null || quantity == null) {
                return ResponseEntity.badRequest().body("userId, symbol, amount, and quantity are required");
            }
            
            Wallet wallet = walletService.purchaseStock(userId, symbol, amount, quantity);
            return ResponseEntity.ok(wallet);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error purchasing stock");
        }
    }
    
    @PostMapping("/sell")
    public ResponseEntity<?> sellStock(@RequestBody Map<String, Object> request) {
        try {
            String userId = (String) request.get("userId");
            String symbol = (String) request.get("symbol");
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            Integer quantity = Integer.parseInt(request.get("quantity").toString());
            
            if (userId == null || symbol == null || amount == null || quantity == null) {
                return ResponseEntity.badRequest().body("userId, symbol, amount, and quantity are required");
            }
            
            Wallet wallet = walletService.sellStock(userId, symbol, amount, quantity);
            return ResponseEntity.ok(wallet);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error selling stock");
        }
    }
    
    @GetMapping("/{userId}/transactions")
    public ResponseEntity<List<WalletTransaction>> getTransactionHistory(@PathVariable String userId) {
        try {
            List<WalletTransaction> transactions = walletService.getTransactionHistory(userId);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

