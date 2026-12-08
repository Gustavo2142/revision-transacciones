package cl.revision.transaction;

import cl.revision.alert.Alert;
import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "external_ref", nullable = false, unique = true, length = 40)
    private String externalRef;

    @Column(name = "occurred_at", nullable = false)
    private OffsetDateTime occurredAt;

    @Column(name = "amount_clp", nullable = false)
    private long amountClp;

    @Column(nullable = false, length = 3)
    private String currency = "CLP";

    @Column(name = "merchant_name", nullable = false, length = 160)
    private String merchantName;

    @Column(name = "merchant_category", nullable = false, length = 80)
    private String merchantCategory;

    @Column(name = "customer_name", nullable = false, length = 160)
    private String customerName;

    @Column(name = "customer_account", nullable = false, length = 40)
    private String customerAccount;

    @Column(nullable = false, length = 40)
    private String channel;

    @Column(nullable = false, length = 300)
    private String description;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @OneToOne(mappedBy = "transaction", fetch = FetchType.LAZY)
    private Alert alert;

    protected Transaction() {}

    public Transaction(String externalRef,
                       OffsetDateTime occurredAt,
                       long amountClp,
                       String currency,
                       String merchantName,
                       String merchantCategory,
                       String customerName,
                       String customerAccount,
                       String channel,
                       String description) {
        this.externalRef = externalRef;
        this.occurredAt = occurredAt;
        this.amountClp = amountClp;
        this.currency = currency;
        this.merchantName = merchantName;
        this.merchantCategory = merchantCategory;
        this.customerName = customerName;
        this.customerAccount = customerAccount;
        this.channel = channel;
        this.description = description;
        this.createdAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public String getExternalRef() { return externalRef; }
    public OffsetDateTime getOccurredAt() { return occurredAt; }
    public long getAmountClp() { return amountClp; }
    public String getCurrency() { return currency; }
    public String getMerchantName() { return merchantName; }
    public String getMerchantCategory() { return merchantCategory; }
    public String getCustomerName() { return customerName; }
    public String getCustomerAccount() { return customerAccount; }
    public String getChannel() { return channel; }
    public String getDescription() { return description; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public Alert getAlert() { return alert; }
}
