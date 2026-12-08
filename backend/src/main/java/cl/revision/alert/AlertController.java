package cl.revision.alert;

import cl.revision.auth.JwtAuthenticationFilter;
import cl.revision.transaction.TransactionDtos;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Alertas y Resumen", description = "Flujo de revisión de alertas y resumen de estados")
public class AlertController {

    private final AlertReviewService alertReviewService;

    public AlertController(AlertReviewService alertReviewService) {
        this.alertReviewService = alertReviewService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Obtener resumen de alertas por estado y parámetros de reglas")
    public AlertReviewService.SummaryDto getSummary() {
        return alertReviewService.getSummary();
    }

    @PatchMapping("/alerts/{id}/review")
    @Operation(summary = "Actualizar estado de revisión, nota del analista y registrar historial")
    public TransactionDtos.TransactionDetailDto reviewAlert(
            @PathVariable Long id,
            @Valid @RequestBody ReviewAlertRequest request,
            @AuthenticationPrincipal JwtAuthenticationFilter.AuthenticatedAnalyst analyst
    ) {
        String actor = analyst != null ? analyst.fullName() : "Analista Demo";
        return alertReviewService.reviewAlert(id, request.status(), request.note(), actor);
    }

    public record ReviewAlertRequest(
            @NotNull(message = "El estado es obligatorio.")
            AlertStatus status,
            @Size(max = 1000, message = "La nota no puede superar los 1000 caracteres.")
            String note
    ) {}
}
