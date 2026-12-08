package cl.revision.alert;

import cl.revision.config.AppProperties;
import cl.revision.transaction.Transaction;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class AlertRuleEngineTest {

    private AlertRuleEngine engine;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties(
                new AppProperties.Security("01234567890123456789012345678901", 3600, "http://localhost:5173"),
                new AppProperties.DemoUser("demo@revision.cl", "Demo", "Demo2026!"),
                new AppProperties.AlertRules(1_500_000L, 15)
        );
        engine = new AlertRuleEngine(props);
    }

    @Test
    void shouldNotFlagNormalTransactionBelowThresholdWithoutDuplicates() {
        Transaction tx = createTx(1L, "TX-1", OffsetDateTime.parse("2026-12-01T10:00:00-03:00"), 120_000L);

        Optional<AlertRuleEngine.EvaluationResult> result = engine.evaluate(tx, List.of());

        assertThat(result).isEmpty();
    }

    @Test
    void shouldFlagHighAmountAtExactThreshold() {
        Transaction tx = createTx(1L, "TX-HIGH", OffsetDateTime.parse("2026-12-01T10:00:00-03:00"), 1_500_000L);

        Optional<AlertRuleEngine.EvaluationResult> result = engine.evaluate(tx, List.of());

        assertThat(result).isPresent();
        assertThat(result.get().alertType()).isEqualTo(AlertType.MONTO_SOBRE_UMBRAL);
        assertThat(result.get().explanation()).contains("1.500.000");
    }

    @Test
    void shouldFlagPossibleDuplicateWithinConfiguredWindow() {
        Transaction first = createTx(1L, "TX-DUP-1", OffsetDateTime.parse("2026-12-01T10:00:00-03:00"), 150_000L);
        Transaction second = createTx(2L, "TX-DUP-2", OffsetDateTime.parse("2026-12-01T10:12:00-03:00"), 150_000L);

        Optional<AlertRuleEngine.EvaluationResult> result = engine.evaluate(second, List.of(first));

        assertThat(result).isPresent();
        assertThat(result.get().alertType()).isEqualTo(AlertType.POSIBLE_DUPLICADO);
        assertThat(result.get().explanation()).contains("TX-DUP-1").contains("15 minutos");
    }

    @Test
    void shouldNotFlagDuplicateOutsideConfiguredWindow() {
        Transaction first = createTx(1L, "TX-OLD", OffsetDateTime.parse("2026-12-01T10:00:00-03:00"), 150_000L);
        Transaction later = createTx(2L, "TX-LATER", OffsetDateTime.parse("2026-12-01T10:30:00-03:00"), 150_000L);

        Optional<AlertRuleEngine.EvaluationResult> result = engine.evaluate(later, List.of(first));

        assertThat(result).isEmpty();
    }

    @Test
    void shouldFlagMultipleWhenBothHighAmountAndDuplicateTrigger() {
        Transaction first = createTx(1L, "TX-M1", OffsetDateTime.parse("2026-12-01T11:00:00-03:00"), 2_000_000L);
        Transaction second = createTx(2L, "TX-M2", OffsetDateTime.parse("2026-12-01T11:05:00-03:00"), 2_000_000L);

        Optional<AlertRuleEngine.EvaluationResult> result = engine.evaluate(second, List.of(first));

        assertThat(result).isPresent();
        assertThat(result.get().alertType()).isEqualTo(AlertType.MULTIPLE);
        assertThat(result.get().ruleCodes()).contains("MONTO_SOBRE_UMBRAL", "POSIBLE_DUPLICADO");
    }

    private Transaction createTx(Long id, String ref, OffsetDateTime occurredAt, long amount) {
        Transaction tx = new Transaction(
                ref, occurredAt, amount, "CLP",
                "Comercio Prueba SpA", "Retail",
                "Cliente Prueba", "CTA-999999",
                "WEB", "Operación de prueba"
        );
        try {
            Field idField = Transaction.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(tx, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
        return tx;
    }
}
