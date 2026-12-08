package cl.revision.alert;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AlertStatusTransitionPolicy {

    public void validateTransition(AlertStatus current, AlertStatus target, String note) {
        if (target == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado de revisión es obligatorio.");
        }

        boolean noteBlank = note == null || note.isBlank();

        if (current == target && noteBlank) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debes cambiar el estado o agregar una nota del analista."
            );
        }

        if (current == AlertStatus.REVISADA && target == AlertStatus.PENDIENTE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Una alerta revisada solo puede reabrirse al estado En revisión."
            );
        }

        if (target == AlertStatus.REVISADA && noteBlank) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Para marcar una alerta como Revisada debes ingresar una nota con tus hallazgos."
            );
        }
    }
}
