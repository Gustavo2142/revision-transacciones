package cl.revision.transaction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.OffsetDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    List<Transaction> findByCustomerAccountAndMerchantNameAndAmountClpAndOccurredAtBetweenAndIdNot(
            String customerAccount,
            String merchantName,
            long amountClp,
            OffsetDateTime start,
            OffsetDateTime end,
            Long excludeId
    );
}
