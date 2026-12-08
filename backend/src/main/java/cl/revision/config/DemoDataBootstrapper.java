package cl.revision.config;

import cl.revision.alert.Alert;
import cl.revision.alert.AlertHistory;
import cl.revision.alert.AlertHistoryRepository;
import cl.revision.alert.AlertRepository;
import cl.revision.alert.AlertRuleEngine;
import cl.revision.alert.AlertStatus;
import cl.revision.auth.UserAccount;
import cl.revision.auth.UserAccountRepository;
import cl.revision.transaction.Transaction;
import cl.revision.transaction.TransactionRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Component
public class DemoDataBootstrapper implements ApplicationRunner {

    private final UserAccountRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final AlertRepository alertRepository;
    private final AlertHistoryRepository alertHistoryRepository;
    private final AlertRuleEngine alertRuleEngine;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties appProperties;

    public DemoDataBootstrapper(UserAccountRepository userRepository,
                                TransactionRepository transactionRepository,
                                AlertRepository alertRepository,
                                AlertHistoryRepository alertHistoryRepository,
                                AlertRuleEngine alertRuleEngine,
                                PasswordEncoder passwordEncoder,
                                AppProperties appProperties) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.alertRepository = alertRepository;
        this.alertHistoryRepository = alertHistoryRepository;
        this.alertRuleEngine = alertRuleEngine;
        this.passwordEncoder = passwordEncoder;
        this.appProperties = appProperties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedDemoUser();
        evaluateMissingAlerts();
    }

    private void seedDemoUser() {
        var demo = appProperties.demoUser();
        if (userRepository.findByEmailIgnoreCase(demo.email()).isEmpty()) {
            UserAccount user = new UserAccount(
                    demo.email().trim().toLowerCase(),
                    demo.fullName(),
                    passwordEncoder.encode(demo.password()),
                    "ANALISTA"
            );
            userRepository.save(user);
        }
    }

    private void evaluateMissingAlerts() {
        if (alertRepository.count() > 0) {
            return;
        }

        List<Transaction> transactions = transactionRepository.findAll();
        int windowMinutes = alertRuleEngine.getDuplicateWindowMinutes();

        for (Transaction tx : transactions) {
            OffsetDateTime start = tx.getOccurredAt().minusMinutes(windowMinutes);
            OffsetDateTime end = tx.getOccurredAt().plusMinutes(windowMinutes);
            List<Transaction> candidates = transactionRepository
                    .findByCustomerAccountAndMerchantNameAndAmountClpAndOccurredAtBetweenAndIdNot(
                            tx.getCustomerAccount(),
                            tx.getMerchantName(),
                            tx.getAmountClp(),
                            start,
                            end,
                            tx.getId()
                    );

            alertRuleEngine.evaluate(tx, candidates).ifPresent(result -> {
                Alert alert = new Alert(tx, result.alertType(), result.ruleCodes(), result.explanation());
                Alert saved = alertRepository.save(alert);

                alertHistoryRepository.save(new AlertHistory(
                        saved,
                        "Motor de Reglas",
                        null,
                        AlertStatus.PENDIENTE,
                        "Alerta generada automáticamente: " + result.explanation()
                ));

                // Estado inicial variado y reproducible para demostrar el resumen en el MVP
                if ("TX-2026-0001".equals(tx.getExternalRef()) || "TX-2026-0010".equals(tx.getExternalRef())) {
                    saved.applyReview(
                            AlertStatus.EN_REVISION,
                            "Solicitado respaldo de factura y confirmación con el titular de la cuenta.",
                            appProperties.demoUser().fullName()
                    );
                    alertRepository.save(saved);
                    alertHistoryRepository.save(new AlertHistory(
                            saved,
                            appProperties.demoUser().fullName(),
                            AlertStatus.PENDIENTE,
                            AlertStatus.EN_REVISION,
                            "Solicitado respaldo de factura y confirmación con el titular de la cuenta."
                    ));
                } else if ("TX-2026-0002".equals(tx.getExternalRef()) || "TX-2026-0012".equals(tx.getExternalRef())) {
                    saved.applyReview(
                            AlertStatus.REVISADA,
                            "Operación validada con respaldo comercial y confirmación telefónica del cliente.",
                            appProperties.demoUser().fullName()
                    );
                    alertRepository.save(saved);
                    alertHistoryRepository.save(new AlertHistory(
                            saved,
                            appProperties.demoUser().fullName(),
                            AlertStatus.PENDIENTE,
                            AlertStatus.REVISADA,
                            "Operación validada con respaldo comercial y confirmación telefónica del cliente."
                    ));
                }
            });
        }
    }
}
