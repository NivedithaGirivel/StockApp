package com.example.stock_app.controller;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api/market")
public class MarketDataController {

    private static final String BASE_URL = "https://marketdata.neueda.com/API/StockFeed";

    private final HttpClient client = HttpClient.newHttpClient();
    private final ObjectMapper mapper = new ObjectMapper();

    @GetMapping("/symbols")
    public ResponseEntity<?> getSymbolsWithPrice() {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/GetSymbolList"))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            List<Map<String, Object>> symbols = mapper.readValue(response.body(), List.class);

            List<Map<String, Object>> enriched = new ArrayList<>();

            for (int i = 0; i < Math.min(10, symbols.size()); i++) {
                Map<String, Object> stock = symbols.get(i);
                String symbol = (String) stock.get("symbol");

                // Add current price
                try {
                    HttpRequest priceReq = HttpRequest.newBuilder()
                            .uri(URI.create(BASE_URL + "/GetStockPricesForSymbol/" + symbol))
                            .build();
                    HttpResponse<String> priceRes = client.send(priceReq, HttpResponse.BodyHandlers.ofString());
                    List<Map<String, Object>> priceList = mapper.readValue(priceRes.body(), List.class);

                    if (!priceList.isEmpty()) {
                        stock.put("currentPrice", priceList.get(0).get("price"));
                    } else {
                        stock.put("currentPrice", null);
                    }
                } catch (Exception e) {
                    stock.put("currentPrice", null);
                }

                enriched.add(stock);
            }

            return ResponseEntity.ok(enriched);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching symbols: " + e.getMessage());
        }
    }

    @GetMapping("/price/{symbol}")
    public ResponseEntity<?> getLatestPrice(@PathVariable String symbol) {
        try {
            String url = BASE_URL + "/GetStockPricesForSymbol/" + symbol;
            HttpRequest request = HttpRequest.newBuilder().uri(URI.create(url)).build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            return ResponseEntity.ok(response.body());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching price: " + e.getMessage());
        }
    }

    @GetMapping("/detail/{symbol}")
    public ResponseEntity<?> getStockDetail(@PathVariable String symbol) {
        try {
            String url = BASE_URL + "/GetSymbolDetails/" + symbol;
            HttpRequest request = HttpRequest.newBuilder().uri(URI.create(url)).build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            List<Map<String, Object>> details = mapper.readValue(response.body(), List.class);

            if (details.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("No details found");
            }

            return ResponseEntity.ok(details.get(0));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching details: " + e.getMessage());
        }
    }

    @GetMapping("/history/{symbol}")
    public ResponseEntity<?> getStockHistory(@PathVariable String symbol) {
        try {
            String url = BASE_URL + "/GetStockPricesForSymbol/" + symbol + "?HowManyValues=10";
            HttpRequest request = HttpRequest.newBuilder().uri(URI.create(url)).build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            List<Map<String, Object>> history = mapper.readValue(response.body(), List.class);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching history: " + e.getMessage());
        }
    }

    @GetMapping("/hourly-prices/{symbol}/{id}")
    public ResponseEntity<List<Map<String, Object>>> getStockPrices(
            @PathVariable String symbol,
            @PathVariable int id) {

        List<Map<String, Object>> result = new ArrayList<>();
        RestTemplate restTemplate = new RestTemplate();

        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm:ss");

        int intervalMinutes;
        int count;

        switch (id) {
            case 1: // Hourly (2min blocks for past 1hr)
                intervalMinutes = 2;
                count = 5;
                break;
            case 2: // Daily (5min blocks for past 1day)
                intervalMinutes = 5;
                count = 5;
                break;
            case 3: // Weekly (10min blocks for past 1 week)
                intervalMinutes = 10;
                count = 5;
                break;
            default:
                return ResponseEntity.badRequest().build();
        }

        for (int i = count - 1; i >= 0; i--) {
            LocalDateTime queryTime = now.minusMinutes(i * intervalMinutes);
            String formattedTime = queryTime.format(formatter);

            String url = String.format(
                    "https://marketdata.neueda.com/API/StockFeed/GetStockPricesForSymbol/%s?HowManyValues=1&WhatTime=%s",
                    symbol, formattedTime);

            try {
                Map<String, Object>[] response = restTemplate.getForObject(url, Map[].class);
                if (response != null && response.length > 0) {
                    Map<String, Object> priceEntry = new HashMap<>();
                    priceEntry.put("time", formattedTime);
                    priceEntry.put("price", response[0].get("price"));
                    result.add(priceEntry);
                }
            } catch (Exception e) {
                System.out.println("Error fetching price for time " + formattedTime + ": " + e.getMessage());
            }
        }

        return ResponseEntity.ok(result);
    }

}
