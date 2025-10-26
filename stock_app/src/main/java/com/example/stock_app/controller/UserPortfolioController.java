package com.example.stock_app.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.stock_app.model.UserPortfolio;
import com.example.stock_app.service.UserPortfolioService;
import com.example.stock_app.dto.PortfolioResponseDTO;

import java.util.List;

@RestController
@RequestMapping("/api/portfolio")
@CrossOrigin(origins = "*")
public class UserPortfolioController {
    @Autowired
    private UserPortfolioService portfolioService;

    @GetMapping("/user/{userId}")
    public List<UserPortfolio> getPortfolioByUser(@PathVariable Integer userId) {
        return portfolioService.getPortfolioByUserId(userId);
    }

    @GetMapping("/{userId}/with-live-data")
    public PortfolioResponseDTO getPortfolioWithLiveData(@PathVariable Integer userId) {
        return portfolioService.getPortfolioWithLiveData(userId);
    }

    @PostMapping("/{userId}/update")
    public void updatePortfolio(@PathVariable Integer userId, 
                               @RequestParam String symbol,
                               @RequestParam Integer quantity,
                               @RequestParam Double buyPrice) {
        portfolioService.updatePortfolio(userId, symbol, quantity, buyPrice);
    }

    @PostMapping("/{userId}/sell")
    public void sellFromPortfolio(@PathVariable Integer userId, 
                                 @RequestParam String symbol,
                                 @RequestParam Integer quantity) {
        portfolioService.sellFromPortfolio(userId, symbol, quantity);
    }
}

