package cl.revision.alert;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AlertStatusTransitionPolicyTest {

    private final AlertStatusTransitionPolicy policy = new AlertStatusTransitionPolicy();

    @Test
    void shouldAllowValidTransitions() {
        assertThatCode(() -> policy.validateTransition(AlertStatus.PENDIENTE, AlertStatus.EN_REVISION, null))
                .doesNotThrowAnyException();
        assertThatCode(() -> policy.validateTransition(AlertStatus.EN_REVISION, AlertStatus.REVISADA, "Validado con cliente"))
                .doesNotThrowAnyException();
        assertThatCode(() -> policy.validateTransition(AlertStatus.REVISADA, AlertStatus.EN_REVISION, "Reapertura por nuevo antecedente"))
                .doesNotThrowAnyException();
    }

    @Test
    void shouldRejectRevisadaWithoutNote() {
        assertThatThrownBy(() -> policy.validateTransition(AlertStatus.PENDIENTE, AlertStatus.REVISADA, "   "))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("nota");
    }

    @Test
    void shouldRejectDirectReopenFromRevisadaToPendiente() {
        assertThatThrownBy(() -> policy.validateTransition(AlertStatus.REVISADA, AlertStatus.PENDIENTE, "Reabrir"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("En revisión");
    }

    @Test
    void shouldRejectNoOpWithoutNote() {
        assertThatThrownBy(() -> policy.validateTransition(AlertStatus.PENDIENTE, AlertStatus.PENDIENTE, ""))
                .isInstanceOf(ResponseStatusException.class);
    }
}
