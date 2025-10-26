package com.example.stock_app.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_portfolio")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserPortfolio {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer userId;

    @Column(length = 10)
    private String symbol; // 🔄 changed from stockId to symbol

    private Integer quantity;
    private Double avgBuyPrice;
}
