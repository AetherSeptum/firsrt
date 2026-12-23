package com.yunshu.zhixue;

import org.apache.ibatis.annotations.Mapper;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * 云枢智学后端启动类。
 */
@SpringBootApplication
@ConfigurationPropertiesScan
@MapperScan(basePackages = "com.yunshu.zhixue.modules", annotationClass = Mapper.class)
public class YunshuZhixueApplication {

    public static void main(String[] args) {
        SpringApplication.run(YunshuZhixueApplication.class, args);
    }
}
