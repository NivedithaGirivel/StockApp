package com.example.stock_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PortfolioItemDTO {
    private String symbol;
    private String companyName;
    private Integer quantity;
    private Double avgBuyPrice;
    private Double currentPrice;
    private Double totalInvestment;
    private Double currentValue;
    private Double profitLoss;
    private Double profitLossPercentage;
    private Boolean isProfit;
}

