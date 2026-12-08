package cl.revision.alert;

import cl.revision.config.AppProperties;
import cl.revision.transaction.Transaction;
import org.springframework.stereotype.Component;

import java.text.NumberFormat;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class AlertRuleEngine {

    private static final Locale LOCALE_CL = Locale.forLanguageTag("es-CL");
    private final long highAmountThresholdClp;
    private final int duplicateWindowMinutes;

    public AlertRuleEngine(AppProperties properties) {
        this.highAmountThresholdClp = properties.alertRules().highAmountThresholdClp();
        this.duplicateWindowMinutes = properties.alertRules().duplicateWindowMinutes();
    }

    public Optional<EvaluationResult> evaluate(Transaction target, List<Transaction> sameKeyCandidates) {
        boolean highAmount = target.getAmountClp() >= highAmountThresholdClp;

        List<Transaction> duplicates = sameKeyCandidates.stream()
                .filter(other -> other.getId() == null || !other.getId().equals(target.getId()))
                .filter(other -> other.getCustomerAccount().equalsIgnoreCase(target.getCustomerAccount()))
                .filter(other -> other.getMerchantName().equalsIgnoreCase(target.getMerchantName()))
                .filter(other -> other.getAmountClp() == target.getAmountClp())
                .filter(other -> {
                    long minutesDiff = Math.abs(Duration.between(other.getOccurredAt(), target.getOccurredAt()).toMinutes());
                    return minutesDiff <= duplicateWindowMinutes;
                })
                .toList();

        boolean possibleDuplicate = !duplicates.isEmpty();

        if (!highAmount && !possibleDuplicate) {
            return Optional.empty();
        }

        List<String> codes = new ArrayList<>();
        List<String> reasons = new ArrayList<>();

        if (highAmount) {
            codes.add(AlertType.MONTO_SOBRE_UMBRAL.name());
            reasons.add(String.format(
                    "Monto de %s CLP iguala o supera el umbral configurado de %s CLP.",
                    formatClp(target.getAmountClp()),
                    formatClp(highAmountThresholdClp)
            ));
        }

        if (possibleDuplicate) {
            codes.add(AlertType.POSIBLE_DUPLICADO.name());
            String refs = duplicates.stream()
                    .map(Transaction::getExternalRef)
                    .sorted()
                    .collect(Collectors.joining(", "));
            reasons.add(String.format(
                    "Posible duplicado: coincide en cliente, comercio y monto con %s dentro de una ventana de %d minutos.",
                    refs,
                    duplicateWindowMinutes
            ));
        }

        AlertType alertType;
        if (highAmount && possibleDuplicate) {
            alertType = AlertType.MULTIPLE;
        } else if (highAmount) {
            alertType = AlertType.MONTO_SOBRE_UMBRAL;
        } else {
            alertType = AlertType.POSIBLE_DUPLICADO;
        }

        return Optional.of(new EvaluationResult(
                alertType,
                String.join(",", codes),
                String.join(" ", reasons)
        ));
    }

    public long getHighAmountThresholdClp() {
        return highAmountThresholdClp;
    }

    public int getDuplicateWindowMinutes() {
        return duplicateWindowMinutes;
    }

    private String formatClp(long amount) {
        NumberFormat nf = NumberFormat.getIntegerInstance(LOCALE_CL);
        return "$" + nf.format(amount);
    }

    public record EvaluationResult(AlertType alertType, String ruleCodes, String explanation) {}
}
