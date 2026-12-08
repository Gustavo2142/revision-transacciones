package cl.revision.alert;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "alert_history")
public class AlertHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "alert_id", nullable = false)
    private Alert alert;

    @Column(name = "changed_by", nullable = false, length = 160)
    private String changedBy;

    @Column(name = "changed_at", nullable = false)
    private OffsetDateTime changedAt = OffsetDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 30)
    private AlertStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 30)
    private AlertStatus newStatus;

    @Column(columnDefinition = "TEXT")
    private String note;

    protected AlertHistory() {}

    public AlertHistory(Alert alert,
                        String changedBy,
                        AlertStatus previousStatus,
                        AlertStatus newStatus,
                        String note) {
        this.alert = alert;
        this.changedBy = changedBy;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.note = note;
        this.changedAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public Alert getAlert() { return alert; }
    public String getChangedBy() { return changedBy; }
    public OffsetDateTime getChangedAt() { return changedAt; }
    public AlertStatus getPreviousStatus() { return previousStatus; }
    public AlertStatus getNewStatus() { return newStatus; }
    public String getNote() { return note; }
}
