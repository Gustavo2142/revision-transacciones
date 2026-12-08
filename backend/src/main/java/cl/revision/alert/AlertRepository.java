package cl.revision.alert;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    Optional<Alert> findByTransactionId(Long transactionId);
    long countByStatus(AlertStatus status);
}
