package com.example.stock_app.repository;

import org.springframework.stereotype.Repository;
import com.example.stock_app.model.UserPortfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserPortfolioRepository extends JpaRepository<UserPortfolio, Integer> {
    
    
    Optional<UserPortfolio> findByUserIdAndSymbol(Integer userId, String symbol);

    List<UserPortfolio> findByUserId(Integer userId);
}
