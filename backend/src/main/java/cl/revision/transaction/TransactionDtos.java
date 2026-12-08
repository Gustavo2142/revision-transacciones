package cl.revision.transaction;

import cl.revision.alert.Alert;
import cl.revision.alert.AlertHistory;
import cl.revision.alert.AlertStatus;
import cl.revision.alert.AlertType;

import java.time.OffsetDateTime;
import java.util.List;

public final class TransactionDtos {

    private TransactionDtos() {}

    public record AlertSummaryDto(
            Long id,
            AlertType alertType,
            String ruleCodes,
            String explanation,
            AlertStatus status,
            String analystNote,
            String updatedBy,
            OffsetDateTime updatedAt
    ) {
        public static AlertSummaryDto from(Alert alert) {
            if (alert == null) return null;
            return new AlertSummaryDto(
                    alert.getId(),
                    alert.getAlertType(),
                    alert.getRuleCodes(),
                    alert.getExplanation(),
                    alert.getStatus(),
                    alert.getAnalystNote(),
                    alert.getUpdatedBy(),
                    alert.getUpdatedAt()
            );
        }
    }

    public record AlertHistoryDto(
            Long id,
            String changedBy,
            OffsetDateTime changedAt,
            AlertStatus previousStatus,
            AlertStatus newStatus,
            String note
    ) {
        public static AlertHistoryDto from(AlertHistory h) {
            return new AlertHistoryDto(
                    h.getId(),
                    h.getChangedBy(),
                    h.getChangedAt(),
                    h.getPreviousStatus(),
                    h.getNewStatus(),
                    h.getNote()
            );
        }
    }

    public record TransactionListItemDto(
            Long id,
            String externalRef,
            OffsetDateTime occurredAt,
            long amountClp,
            String currency,
            String merchantName,
            String merchantCategory,
            String customerName,
            String customerAccount,
            String channel,
            AlertSummaryDto alert
    ) {
        public static TransactionListItemDto from(Transaction tx) {
            return new TransactionListItemDto(
                    tx.getId(),
                    tx.getExternalRef(),
                    tx.getOccurredAt(),
                    tx.getAmountClp(),
                    tx.getCurrency(),
                    tx.getMerchantName(),
                    tx.getMerchantCategory(),
                    tx.getCustomerName(),
                    tx.getCustomerAccount(),
                    tx.getChannel(),
                    AlertSummaryDto.from(tx.getAlert())
            );
        }
    }

    public record TransactionDetailDto(
            Long id,
            String externalRef,
            OffsetDateTime occurredAt,
            long amountClp,
            String currency,
            String merchantName,
            String merchantCategory,
            String customerName,
            String customerAccount,
            String channel,
            String description,
            AlertSummaryDto alert,
            List<AlertHistoryDto> history
    ) {
        public static TransactionDetailDto from(Transaction tx, List<AlertHistory> history) {
            return new TransactionDetailDto(
                    tx.getId(),
                    tx.getExternalRef(),
                    tx.getOccurredAt(),
                    tx.getAmountClp(),
                    tx.getCurrency(),
                    tx.getMerchantName(),
                    tx.getMerchantCategory(),
                    tx.getCustomerName(),
                    tx.getCustomerAccount(),
                    tx.getChannel(),
                    tx.getDescription(),
                    AlertSummaryDto.from(tx.getAlert()),
                    history.stream().map(AlertHistoryDto::from).toList()
            );
        }
    }
}
