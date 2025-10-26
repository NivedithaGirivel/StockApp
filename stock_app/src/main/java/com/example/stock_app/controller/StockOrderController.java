package com.example.stock_app.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.stock_app.model.StockOrder;
import com.example.stock_app.service.StockOrderService;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class StockOrderController {
    @Autowired
    private StockOrderService orderService;

    @PostMapping
    public StockOrder placeOrder(@RequestBody StockOrder order) {
        return orderService.placeOrder(order);
    }

    @GetMapping("/user/{userId}")
    public List<StockOrder> getOrdersByUser(@PathVariable Integer userId) {
        return orderService.getOrdersByUserId(userId);
    }
}