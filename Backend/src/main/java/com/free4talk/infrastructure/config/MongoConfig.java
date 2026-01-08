package com.free4talk.infrastructure.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.AbstractMongoClientConfiguration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

/**
 * MongoDB Configuration
 * 
 * Design Pattern: Configuration Pattern
 * Memory Optimization:
 * - Connection pooling
 * - Index management
 */
@Configuration
@EnableMongoRepositories(basePackages = "com.free4talk.domain.repository")
// @EnableMongoAuditing
public class MongoConfig extends AbstractMongoClientConfiguration {
    
    @Override
    protected String getDatabaseName() {
        return "free4talk";
    }
}

