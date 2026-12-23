package com.yunshu.zhixue.security;

import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.entity.Role;
import com.yunshu.zhixue.modules.system.service.AdminUserService;
import com.yunshu.zhixue.modules.system.service.PermissionService;
import com.yunshu.zhixue.modules.system.service.RoleService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * 管理端 JWT 认证过滤器（仅挂在管理端过滤链 /api/admin/**）。
 * <p>令牌保持精简，权限上下文按请求从数据库装载（04 §2.8 X9）：账号被删除/禁用、角色或权限变更即时生效；
 * 装载失败不设置认证上下文，由统一入口返回 401 + 10001。</p>
 */
@Component
@RequiredArgsConstructor
public class AdminJwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtTokenProvider tokenProvider;
    private final TokenStore tokenStore;
    private final AdminUserService adminUserService;
    private final RoleService roleService;
    private final PermissionService permissionService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(BEARER_PREFIX)) {
            try {
                authenticate(header.substring(BEARER_PREFIX.length()), request);
            } catch (JwtException | IllegalArgumentException ex) {
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }

    private void authenticate(String token, HttpServletRequest request) {
        Claims claims = tokenProvider.parse(token, JwtTokenProvider.AUD_ADMIN);
        if (!JwtTokenProvider.TYPE_ACCESS.equals(claims.get(JwtTokenProvider.CLAIM_TYPE))) {
            return;
        }
        if (tokenStore.isBlacklisted(claims.getId())) {
            return;
        }
        Long userId = Long.valueOf(claims.getSubject());
        AdminUser user = adminUserService.getActiveById(userId);
        if (user == null || !Integer.valueOf(1).equals(user.getStatus())) {
            return;
        }
        Role role = roleService.getActiveById(user.getRoleId());
        if (role == null) {
            return;
        }
        Set<String> permissions = new LinkedHashSet<>(permissionService.resolvePermissions(role.getCode(), role.getId()));
        LoginUser loginUser = new LoginUser(user.getId(), user.getUsername(), role.getId(), role.getName(), role.getCode(), permissions);

        List<SimpleGrantedAuthority> authorities = new ArrayList<>();
        if (loginUser.isSuperAdmin()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + SecurityConstants.ROLE_SUPER_ADMIN));
        }
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(loginUser, null, authorities);
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}
