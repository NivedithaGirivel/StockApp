package com.example.stock_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PortfolioSummaryDTO {
    private Double totalInvestment;
    private Double currentValue;
    private Double totalProfitLoss;
    private Double totalProfitLossPercentage;
    private Boolean isOverallProfit;
}

