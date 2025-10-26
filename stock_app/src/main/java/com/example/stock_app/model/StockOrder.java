package com.example.stock_app.model;

import java.sql.Timestamp;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "stock_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StockOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private Integer userId;

    private String symbol;

    private int quantity;

    private Double buy_price;

    @Enumerated(EnumType.STRING)
    private OrderType orderType;

    private int status_code;
    private Timestamp createdAt;

    public enum OrderType {
        BUY, SELL
    }
}
