package com.example.stock_app.repository;

import com.example.stock_app.model.WalletTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {
    
    List<WalletTransaction> findByWalletIdOrderByTransactionDateDesc(Long walletId);
    
    @Query("SELECT wt FROM WalletTransaction wt WHERE wt.walletId = :walletId ORDER BY wt.transactionDate DESC")
    List<WalletTransaction> findTransactionsByWalletId(@Param("walletId") Long walletId);
}

