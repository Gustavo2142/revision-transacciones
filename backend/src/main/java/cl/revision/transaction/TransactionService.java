package cl.revision.transaction;

import cl.revision.alert.AlertHistory;
import cl.revision.alert.AlertHistoryRepository;
import cl.revision.alert.AlertStatus;
import cl.revision.common.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AlertHistoryRepository alertHistoryRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              AlertHistoryRepository alertHistoryRepository) {
        this.transactionRepository = transactionRepository;
        this.alertHistoryRepository = alertHistoryRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionDtos.TransactionListItemDto> list(
            String search,
            OffsetDateTime dateFrom,
            OffsetDateTime dateTo,
            Long minAmount,
            Long maxAmount,
            AlertStatus status,
            String alertType,
            int page,
            int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "occurredAt", "id"));

        var spec = TransactionSpecifications.withFilters(
                search, dateFrom, dateTo, minAmount, maxAmount, status, alertType
        );

        Page<TransactionDtos.TransactionListItemDto> result = transactionRepository.findAll(spec, pageable)
                .map(TransactionDtos.TransactionListItemDto::from);

        return PageResponse.from(result);
    }

    @Transactional(readOnly = true)
    public TransactionDtos.TransactionDetailDto getDetail(Long transactionId) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transacción no encontrada."));

        List<AlertHistory> history = tx.getAlert() != null
                ? alertHistoryRepository.findByAlertIdOrderByChangedAtDescIdDesc(tx.getAlert().getId())
                : List.of();

        return TransactionDtos.TransactionDetailDto.from(tx, history);
    }
}
