package com.example.stock_app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.stock_app.model.UserPortfolio;
import com.example.stock_app.repository.UserPortfolioRepository;
import com.example.stock_app.service.WalletService;
import com.example.stock_app.dto.PortfolioItemDTO;
import com.example.stock_app.dto.PortfolioSummaryDTO;
import com.example.stock_app.dto.PortfolioResponseDTO;

import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.math.BigDecimal;

@Service
public class UserPortfolioService {
    @Autowired
    private UserPortfolioRepository portfolioRepo;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private WalletService walletService;

    public List<UserPortfolio> getPortfolioByUserId(Integer userId) {
        return portfolioRepo.findByUserId(userId);
    }

    public PortfolioResponseDTO getPortfolioWithLiveData(Integer userId) {
        List<UserPortfolio> portfolioItems = portfolioRepo.findByUserId(userId);
        List<PortfolioItemDTO> portfolioItemDTOs = new ArrayList<>();
        
        double totalInvestment = 0.0;
        double totalCurrentValue = 0.0;

        for (UserPortfolio item : portfolioItems) {
            try {
                // Get current price from market data API
                String url = "http://localhost:8080/api/market/detail/" + item.getSymbol();
                Map<String, Object> marketData = restTemplate.getForObject(url, Map.class);
                
                Double currentPrice = 0.0;
                String companyName = item.getSymbol();
                
                if (marketData != null) {
                    // Get the latest price from the price API
                    String priceUrl = "http://localhost:8080/api/market/price/" + item.getSymbol();
                    try {
                        List<Map<String, Object>> priceData = restTemplate.getForObject(priceUrl, List.class);
                        if (priceData != null && !priceData.isEmpty()) {
                            currentPrice = ((Number) priceData.get(0).get("price")).doubleValue();
                        }
                    } catch (Exception priceEx) {
                        currentPrice = 0.0;
                    }
                    companyName = (String) marketData.get("companyName");
                    if (companyName == null) {
                        companyName = item.getSymbol();
                    }
                }

                // Calculate profit/loss
                double investment = item.getQuantity() * item.getAvgBuyPrice();
                double currentValue = item.getQuantity() * currentPrice;
                double profitLoss = currentValue - investment;
                double profitLossPercentage = investment > 0 ? (profitLoss / investment) * 100 : 0.0;

                PortfolioItemDTO dto = new PortfolioItemDTO(
                    item.getSymbol(),
                    companyName,
                    item.getQuantity(),
                    item.getAvgBuyPrice(),
                    currentPrice,
                    investment,
                    currentValue,
                    profitLoss,
                    profitLossPercentage,
                    profitLoss >= 0
                );

                portfolioItemDTOs.add(dto);
                totalInvestment += investment;
                totalCurrentValue += currentValue;

            } catch (Exception e) {
                // If API call fails, create DTO with zero current price
                double investment = item.getQuantity() * item.getAvgBuyPrice();
                
                PortfolioItemDTO dto = new PortfolioItemDTO(
                    item.getSymbol(),
                    item.getSymbol(),
                    item.getQuantity(),
                    item.getAvgBuyPrice(),
                    0.0,
                    investment,
                    0.0,
                    -investment,
                    -100.0,
                    false
                );

                portfolioItemDTOs.add(dto);
                totalInvestment += investment;
            }
        }

        // Calculate overall summary
        double totalProfitLoss = totalCurrentValue - totalInvestment;
        double totalProfitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0.0;

        PortfolioSummaryDTO summary = new PortfolioSummaryDTO(
            totalInvestment,
            totalCurrentValue,
            totalProfitLoss,
            totalProfitLossPercentage,
            totalProfitLoss >= 0
        );

        return new PortfolioResponseDTO(portfolioItemDTOs, summary);
    }

    public void updatePortfolio(Integer userId, String symbol, Integer quantity, Double buyPrice) {
        UserPortfolio existingPortfolio = portfolioRepo.findByUserIdAndSymbol(userId, symbol).orElse(null);
        
        if (existingPortfolio != null) {
            // Update existing portfolio item - calculate new average price
            int newQuantity = existingPortfolio.getQuantity() + quantity;
            double totalCost = (existingPortfolio.getQuantity() * existingPortfolio.getAvgBuyPrice()) + (quantity * buyPrice);
            double newAvgPrice = totalCost / newQuantity;
            
            existingPortfolio.setQuantity(newQuantity);
            existingPortfolio.setAvgBuyPrice(newAvgPrice);
            portfolioRepo.save(existingPortfolio);
        } else {
            // Create new portfolio item
            UserPortfolio newPortfolio = new UserPortfolio();
            newPortfolio.setUserId(userId);
            newPortfolio.setSymbol(symbol);
            newPortfolio.setQuantity(quantity);
            newPortfolio.setAvgBuyPrice(buyPrice);
            portfolioRepo.save(newPortfolio);
        }
    }

    public void sellFromPortfolio(Integer userId, String symbol, Integer quantityToSell) {
        UserPortfolio existingPortfolio = portfolioRepo.findByUserIdAndSymbol(userId, symbol)
            .orElseThrow(() -> new RuntimeException("No holdings found for " + symbol));
        
        if (existingPortfolio.getQuantity() < quantityToSell) {
            throw new RuntimeException("Insufficient shares to sell. You have " + 
                existingPortfolio.getQuantity() + " shares but trying to sell " + quantityToSell);
        }
        
        // Get current market price for the sale
        double currentPrice = 0.0;
        try {
            String priceUrl = "http://localhost:8080/api/market/price/" + symbol;
            List<Map<String, Object>> priceData = restTemplate.getForObject(priceUrl, List.class);
            if (priceData != null && !priceData.isEmpty()) {
                currentPrice = ((Number) priceData.get(0).get("price")).doubleValue();
            }
        } catch (Exception e) {
            throw new RuntimeException("Unable to get current market price for " + symbol);
        }
        
        if (currentPrice <= 0) {
            throw new RuntimeException("Invalid market price for " + symbol);
        }
        
        // Calculate sale amount
        BigDecimal saleAmount = BigDecimal.valueOf(currentPrice * quantityToSell);
        
        // Update wallet with sale proceeds
        walletService.sellStock(userId.toString(), symbol, saleAmount, quantityToSell);
        
        int newQuantity = existingPortfolio.getQuantity() - quantityToSell;
        
        if (newQuantity == 0) {
            // Remove the portfolio item if all shares are sold
            portfolioRepo.delete(existingPortfolio);
        } else {
            // Update the quantity
            existingPortfolio.setQuantity(newQuantity);
            portfolioRepo.save(existingPortfolio);
        }
    }
}