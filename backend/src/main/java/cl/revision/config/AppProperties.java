package cl.revision.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Security security,
        DemoUser demoUser,
        AlertRules alertRules
) {
    public record Security(
            String jwtSecret,
            long jwtExpirationSeconds,
            String corsAllowedOrigins
    ) {}

    public record DemoUser(
            String email,
            String fullName,
            String password
    ) {}

    public record AlertRules(
            long highAmountThresholdClp,
            int duplicateWindowMinutes
    ) {}
}
