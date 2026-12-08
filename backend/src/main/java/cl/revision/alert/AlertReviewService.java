package cl.revision.alert;

import cl.revision.transaction.TransactionDtos;
import cl.revision.transaction.TransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AlertReviewService {

    private final AlertRepository alertRepository;
    private final AlertHistoryRepository alertHistoryRepository;
    private final TransactionRepository transactionRepository;
    private final AlertStatusTransitionPolicy transitionPolicy;
    private final AlertRuleEngine alertRuleEngine;

    public AlertReviewService(AlertRepository alertRepository,
                              AlertHistoryRepository alertHistoryRepository,
                              TransactionRepository transactionRepository,
                              AlertStatusTransitionPolicy transitionPolicy,
                              AlertRuleEngine alertRuleEngine) {
        this.alertRepository = alertRepository;
        this.alertHistoryRepository = alertHistoryRepository;
        this.transactionRepository = transactionRepository;
        this.transitionPolicy = transitionPolicy;
        this.alertRuleEngine = alertRuleEngine;
    }

    @Transactional
    public TransactionDtos.TransactionDetailDto reviewAlert(
            Long alertId,
            AlertStatus newStatus,
            String note,
            String analystDisplayName
    ) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alerta no encontrada."));

        String cleanNote = note != null ? note.trim() : null;
        if (cleanNote != null && cleanNote.isEmpty()) {
            cleanNote = null;
        }

        AlertStatus previousStatus = alert.getStatus();
        transitionPolicy.validateTransition(previousStatus, newStatus, cleanNote);

        alert.applyReview(newStatus, cleanNote, analystDisplayName);
        alertRepository.save(alert);

        AlertHistory entry = new AlertHistory(alert, analystDisplayName, previousStatus, newStatus, cleanNote);
        alertHistoryRepository.save(entry);

        List<AlertHistory> history = alertHistoryRepository.findByAlertIdOrderByChangedAtDescIdDesc(alert.getId());
        return TransactionDtos.TransactionDetailDto.from(alert.getTransaction(), history);
    }

    @Transactional(readOnly = true)
    public SummaryDto getSummary() {
        long pendiente = alertRepository.countByStatus(AlertStatus.PENDIENTE);
        long enRevision = alertRepository.countByStatus(AlertStatus.EN_REVISION);
        long revisada = alertRepository.countByStatus(AlertStatus.REVISADA);
        long totalAlerts = pendiente + enRevision + revisada;
        long totalTransactions = transactionRepository.count();

        return new SummaryDto(
                pendiente,
                enRevision,
                revisada,
                totalAlerts,
                totalTransactions,
                alertRuleEngine.getHighAmountThresholdClp(),
                alertRuleEngine.getDuplicateWindowMinutes()
        );
    }

    public record SummaryDto(
            long pendiente,
            long enRevision,
            long revisada,
            long totalAlerts,
            long totalTransactions,
            long highAmountThresholdClp,
            int duplicateWindowMinutes
    ) {}
}
