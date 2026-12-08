package cl.revision.alert;

import cl.revision.transaction.Transaction;
import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "alerts")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "transaction_id", nullable = false, unique = true)
    private Transaction transaction;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_type", nullable = false, length = 40)
    private AlertType alertType;

    @Column(name = "rule_codes", nullable = false, length = 120)
    private String ruleCodes;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private AlertStatus status = AlertStatus.PENDIENTE;

    @Column(name = "analyst_note", columnDefinition = "TEXT")
    private String analystNote;

    @Column(name = "updated_by", length = 160)
    private String updatedBy;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    protected Alert() {}

    public Alert(Transaction transaction, AlertType alertType, String ruleCodes, String explanation) {
        this.transaction = transaction;
        this.alertType = alertType;
        this.ruleCodes = ruleCodes;
        this.explanation = explanation;
        this.status = AlertStatus.PENDIENTE;
        this.createdAt = OffsetDateTime.now();
        this.updatedAt = OffsetDateTime.now();
    }

    public void applyReview(AlertStatus newStatus, String note, String analystName) {
        this.status = newStatus;
        this.analystNote = note;
        this.updatedBy = analystName;
        this.updatedAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public Transaction getTransaction() { return transaction; }
    public AlertType getAlertType() { return alertType; }
    public String getRuleCodes() { return ruleCodes; }
    public String getExplanation() { return explanation; }
    public AlertStatus getStatus() { return status; }
    public String getAnalystNote() { return analystNote; }
    public String getUpdatedBy() { return updatedBy; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
