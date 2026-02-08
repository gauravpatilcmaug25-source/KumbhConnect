package com.kumbhconnect.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI kumbhApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("KumbhConnect API")
                        .version("1.0")
                        .description("Backend APIs for KumbhConnect"));
    }
}
