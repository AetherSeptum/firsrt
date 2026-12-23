package com.yunshu.zhixue.integration;

import com.yunshu.zhixue.config.MinioProperties;
import io.minio.BucketExistsArgs;
import io.minio.MinioClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 开发环境基础设施连通性验证：需要 docker/ 下的 MySQL、Redis、MinIO 已启动。
 */
@SpringBootTest
class InfrastructureIntegrationTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Autowired
    private MinioClient minioClient;

    @Autowired
    private MinioProperties minioProperties;

    @Test
    void mysqlShouldBeReachableAndSeeded() {
        Integer one = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        assertEquals(1, one);

        Integer tables = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'yszx'", Integer.class);
        assertEquals(23, tables);

        Integer subjects = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM subject WHERE delete_flag = 0", Integer.class);
        assertTrue(subjects != null && subjects >= 8, "应存在 8 个学科种子数据");
    }

    @Test
    void redisShouldBeReachable() {
        String key = "yszx:test:ping";
        redisTemplate.opsForValue().set(key, "pong");
        assertEquals("pong", redisTemplate.opsForValue().get(key));
        redisTemplate.delete(key);
    }

    @Test
    void minioBucketShouldExist() throws Exception {
        boolean exists = minioClient.bucketExists(
                BucketExistsArgs.builder().bucket(minioProperties.bucket()).build());
        assertTrue(exists, "MinIO 桶 " + minioProperties.bucket() + " 应已由 minio-init 创建");
    }
}
