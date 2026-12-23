package com.yunshu.zhixue.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI 契约配置（02 文档 D21：springdoc-openapi 生成 openapi.json 作为两端类型唯一契约源）。
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI yszxOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("云枢智学 API")
                        .version("v1")
                        .description("学员端前缀 /api/portal/v1，管理端前缀 /api/admin/v1；令牌通过 Authorization: Bearer <accessToken> 传递"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
