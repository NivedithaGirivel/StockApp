package com.example.stock_app.service;

import com.example.stock_app.model.Wallet;
import com.example.stock_app.model.WalletTransaction;
import com.example.stock_app.repository.WalletRepository;
import com.example.stock_app.repository.WalletTransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class WalletService {
    
    @Autowired
    private WalletRepository walletRepository;
    
    @Autowired
    private WalletTransactionRepository transactionRepository;
    
    public Wallet getOrCreateWallet(String userId) {
        Optional<Wallet> existingWallet = walletRepository.findByUserId(userId);
        if (existingWallet.isPresent()) {
            return existingWallet.get();
        }
        
        Wallet newWallet = new Wallet();
        newWallet.setUserId(userId);
        newWallet.setBalance(BigDecimal.ZERO);
        return walletRepository.save(newWallet);
    }
    
    public Wallet addFunds(String userId, BigDecimal amount, String description) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be positive");
        }
        
        Wallet wallet = getOrCreateWallet(userId);
        wallet.setBalance(wallet.getBalance().add(amount));
        wallet = walletRepository.save(wallet);
        
        // Record transaction
        WalletTransaction transaction = new WalletTransaction();
        transaction.setWalletId(wallet.getId());
        transaction.setTransactionType(WalletTransaction.TransactionType.DEPOSIT);
        transaction.setAmount(amount);
        transaction.setDescription(description != null ? description : "Funds added to wallet");
        transactionRepository.save(transaction);
        
        return wallet;
    }
    
    public Wallet purchaseStock(String userId, String symbol, BigDecimal amount, int quantity) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Purchase amount must be positive");
        }
        
        Wallet wallet = getOrCreateWallet(userId);
        
        if (wallet.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }
        
        wallet.setBalance(wallet.getBalance().subtract(amount));
        wallet = walletRepository.save(wallet);
        
        // Record transaction
        WalletTransaction transaction = new WalletTransaction();
        transaction.setWalletId(wallet.getId());
        transaction.setTransactionType(WalletTransaction.TransactionType.STOCK_PURCHASE);
        transaction.setAmount(amount);
        transaction.setDescription(String.format("Purchased %d shares of %s", quantity, symbol));
        transactionRepository.save(transaction);
        
        return wallet;
    }
    
    public Wallet sellStock(String userId, String symbol, BigDecimal amount, int quantity) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Sale amount must be positive");
        }
        
        Wallet wallet = getOrCreateWallet(userId);
        
        // Add sale proceeds to wallet
        wallet.setBalance(wallet.getBalance().add(amount));
        wallet = walletRepository.save(wallet);
        
        // Record transaction
        WalletTransaction transaction = new WalletTransaction();
        transaction.setWalletId(wallet.getId());
        transaction.setTransactionType(WalletTransaction.TransactionType.STOCK_SALE);
        transaction.setAmount(amount);
        transaction.setDescription(String.format("Sold %d shares of %s", quantity, symbol));
        transactionRepository.save(transaction);
        
        return wallet;
    }
    
    public List<WalletTransaction> getTransactionHistory(String userId) {
        Wallet wallet = getOrCreateWallet(userId);
        return transactionRepository.findByWalletIdOrderByTransactionDateDesc(wallet.getId());
    }
    
    public BigDecimal getBalance(String userId) {
        Wallet wallet = getOrCreateWallet(userId);
        return wallet.getBalance();
    }
}

