package com.example.stock_app.service;

import com.example.stock_app.model.StockOrder;
import com.example.stock_app.model.UserPortfolio;
import com.example.stock_app.repository.StockOrderRepository;
import com.example.stock_app.repository.UserPortfolioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.sql.Timestamp;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class StockOrderService {
    @Autowired
    private StockOrderRepository orderRepo;

    @Autowired
    private UserPortfolioRepository portfolioRepo;

    private final String MARKET_DATA_API = "https://marketdata.neueda.com/API/StockFeed/GetStockPricesForSymbol/";

    public StockOrder placeOrder(StockOrder order) {
        order.setStatus_code(0);
        order.setCreatedAt(new Timestamp(System.currentTimeMillis()));

        if (order.getOrderType() == StockOrder.OrderType.BUY) {
            Integer userId = order.getUserId();
            String symbol = order.getSymbol();
            int qty = order.getQuantity();

            // Fetch latest price from external API
            double buyPrice = fetchLatestPrice(symbol);

            Optional<UserPortfolio> portfolioOpt = portfolioRepo.findByUserIdAndSymbol(userId, symbol);

            if (portfolioOpt.isPresent()) {
                UserPortfolio portfolio = portfolioOpt.get();
                int existingQty = portfolio.getQuantity();
                double oldTotal = existingQty * portfolio.getAvgBuyPrice();
                double newTotal = qty * buyPrice;
                double newAvg = (oldTotal + newTotal) / (existingQty + qty);
                portfolio.setQuantity(existingQty + qty);
                portfolio.setAvgBuyPrice(newAvg);
                portfolioRepo.save(portfolio);
            } else {
                UserPortfolio newEntry = new UserPortfolio(null, userId, symbol, qty, buyPrice);
                portfolioRepo.save(newEntry);
            }
        }

        return orderRepo.save(order);
    }

    public List<StockOrder> getOrdersByUserId(Integer userId) {
        return orderRepo.findByUserId(userId);
    }

    private double fetchLatestPrice(String symbol) {
        RestTemplate restTemplate = new RestTemplate();
        String url = MARKET_DATA_API + symbol;

        try {
            List<Map<String, Object>> response = restTemplate.getForObject(url, List.class);
            if (response != null && !response.isEmpty()) {
                Object priceObj = response.get(0).get("price");
                return Double.parseDouble(priceObj.toString());
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        throw new RuntimeException("Failed to fetch price for symbol: " + symbol);
    }
}
