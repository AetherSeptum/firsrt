package com.yunshu.zhixue.common.util;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/**
 * 时间工具：数据库统一 UTC 存储，接口输出与导出按 Asia/Shanghai 展示（04 文档 §2.11）。
 */
public final class DateTimeUtil {

    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter COMPACT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private DateTimeUtil() {
    }

    public static LocalDateTime nowUtc() {
        return LocalDateTime.now(ZoneOffset.UTC);
    }

    /** UTC 时间 → Asia/Shanghai（+08:00）字符串 yyyy-MM-dd HH:mm:ss；null 返回 null */
    public static String formatShanghai(LocalDateTime utc) {
        return utc == null ? null : utc.plusHours(8).format(DATE_TIME);
    }

    /** 当前上海时间戳 yyyyMMddHHmmss（导出文件名） */
    public static String shanghaiTimestamp() {
        return LocalDateTime.now(ZoneOffset.UTC).plusHours(8).format(COMPACT);
    }
}
