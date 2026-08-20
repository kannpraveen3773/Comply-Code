package com.example;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

public class SecurityFilter implements Filter {
    
    /**
     * Inspects request headers and enforces HTTPS protocol redirection.
     * REQ-002: HTTPS Connection security check
     */
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws Exception {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse res = (HttpServletResponse) response;

        String proto = req.getHeader("X-Forwarded-Proto");
        boolean isHttps = req.isSecure() || "https".equalsIgnoreCase(proto);

        if (!isHttps) {
            // Redirect non-secured HTTP traffic to secured HTTPS endpoint
            String redirectUrl = "https://" + req.getServerName() + req.getRequestURI();
            res.sendRedirect(redirectUrl);
            return;
        }

        chain.doFilter(request, response);
    }
}
