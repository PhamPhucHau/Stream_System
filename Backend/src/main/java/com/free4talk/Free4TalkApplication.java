package com.free4talk;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main Application Entry Point
 * 
 * @SpringBootApplication: Enables auto-configuration and component scanning
 * @EnableMongoAuditing: Enables MongoDB auditing (createdAt, updatedAt)
 * @EnableAsync: Enables async method execution
 * @EnableScheduling: Enables scheduled tasks
 */
@SpringBootApplication
@EnableMongoAuditing
@EnableAsync
@EnableScheduling
public class Free4TalkApplication {

    public static void main(String[] args) {
        SpringApplication.run(Free4TalkApplication.class, args);
    }
}

