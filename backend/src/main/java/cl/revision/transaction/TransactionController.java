package cl.revision.transaction;

import cl.revision.alert.AlertStatus;
import cl.revision.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;

@RestController
@RequestMapping("/api/transactions")
@Tag(name = "Transacciones", description = "Bandeja de transacciones, filtros y ficha de detalle")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    @Operation(summary = "Listar transacciones con búsqueda, filtros y paginación")
    public PageResponse<TransactionDtos.TransactionListItemDto> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime dateTo,
            @RequestParam(required = false) Long minAmount,
            @RequestParam(required = false) Long maxAmount,
            @RequestParam(required = false) AlertStatus status,
            @RequestParam(required = false) String alertType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return transactionService.list(search, dateFrom, dateTo, minAmount, maxAmount, status, alertType, page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener ficha completa de una transacción con su alerta e historial")
    public TransactionDtos.TransactionDetailDto getDetail(@PathVariable Long id) {
        return transactionService.getDetail(id);
    }
}
