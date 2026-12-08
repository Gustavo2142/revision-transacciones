package cl.revision.transaction;

import cl.revision.alert.Alert;
import cl.revision.alert.AlertStatus;
import cl.revision.alert.AlertType;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

public final class TransactionSpecifications {

    private TransactionSpecifications() {}

    public static Specification<Transaction> withFilters(
            String search,
            OffsetDateTime dateFrom,
            OffsetDateTime dateTo,
            Long minAmount,
            Long maxAmount,
            AlertStatus status,
            String alertTypeFilter
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Transaction, Alert> alertJoin = root.join("alert", JoinType.LEFT);

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("externalRef")), pattern),
                        cb.like(cb.lower(root.get("merchantName")), pattern),
                        cb.like(cb.lower(root.get("customerName")), pattern),
                        cb.like(cb.lower(root.get("customerAccount")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }

            if (dateFrom != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("occurredAt"), dateFrom));
            }
            if (dateTo != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("occurredAt"), dateTo));
            }
            if (minAmount != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("amountClp"), minAmount));
            }
            if (maxAmount != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("amountClp"), maxAmount));
            }
            if (status != null) {
                predicates.add(cb.equal(alertJoin.get("status"), status));
            }
            if (alertTypeFilter != null && !alertTypeFilter.isBlank()) {
                String normalized = alertTypeFilter.trim().toUpperCase();
                if ("SIN_ALERTA".equals(normalized)) {
                    predicates.add(cb.isNull(alertJoin.get("id")));
                } else if ("CON_ALERTA".equals(normalized)) {
                    predicates.add(cb.isNotNull(alertJoin.get("id")));
                } else {
                    AlertType parsed = AlertType.valueOf(normalized);
                    predicates.add(cb.equal(alertJoin.get("alertType"), parsed));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
