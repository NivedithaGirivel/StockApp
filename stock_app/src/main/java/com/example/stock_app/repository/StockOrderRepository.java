package com.example.stock_app.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.stock_app.model.StockOrder;

import java.util.List;

public interface StockOrderRepository extends JpaRepository<StockOrder, Integer> {
    List<StockOrder> findByUserId(Integer userId);
}