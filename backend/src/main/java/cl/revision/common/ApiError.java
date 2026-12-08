package cl.revision.common;

import java.time.OffsetDateTime;
import java.util.List;

public record ApiError(
        String code,
        String message,
        OffsetDateTime timestamp,
        List<String> details
) {
    public static ApiError of(String code, String message) {
        return new ApiError(code, message, OffsetDateTime.now(), List.of());
    }

    public static ApiError of(String code, String message, List<String> details) {
        return new ApiError(code, message, OffsetDateTime.now(), details);
    }
}
