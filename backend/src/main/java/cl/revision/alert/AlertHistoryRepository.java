package cl.revision.alert;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertHistoryRepository extends JpaRepository<AlertHistory, Long> {
    List<AlertHistory> findByAlertIdOrderByChangedAtDescIdDesc(Long alertId);
}
