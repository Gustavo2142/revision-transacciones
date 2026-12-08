package cl.revision;

import cl.revision.alert.AlertHistoryRepository;
import cl.revision.alert.AlertRepository;
import cl.revision.alert.AlertStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class TransactionReviewIntegrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AlertRepository alertRepository;

    @Autowired
    private AlertHistoryRepository alertHistoryRepository;

    @Test
    void shouldAuthenticateFilterReviewAndPersistHistoryInPostgres() throws Exception {
        // 1. Login con usuario demo
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"analista@revision.cl","password":"Demo2026!"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        // 2. Verificar resumen inicial y alertas sembradas en PostgreSQL
        mockMvc.perform(get("/api/summary")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTransactions").value(34))
                .andExpect(jsonPath("$.totalAlerts").value(18));

        // 3. Filtrar alertas pendientes por monto sobre umbral
        MvcResult listResult = mockMvc.perform(get("/api/transactions")
                        .param("status", "PENDIENTE")
                        .param("alertType", "MONTO_SOBRE_UMBRAL")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andReturn();

        JsonNode firstItem = objectMapper.readTree(listResult.getResponse().getContentAsString())
                .get("items").get(0);
        long txId = firstItem.get("id").asLong();
        long alertId = firstItem.get("alert").get("id").asLong();

        // 4. Rechazar cierre a REVISADA sin nota
        mockMvc.perform(patch("/api/alerts/{id}/review", alertId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"REVISADA","note":""}
                                """))
                .andExpect(status().isBadRequest());

        // 5. Transicionar a EN_REVISION y luego a REVISADA con nota
        mockMvc.perform(patch("/api/alerts/{id}/review", alertId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"EN_REVISION","note":"Se contacta al comercio para validar factura."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alert.status").value("EN_REVISION"));

        mockMvc.perform(patch("/api/alerts/{id}/review", alertId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"REVISADA","note":"Factura verificada correctamente. Operación legítima."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alert.status").value("REVISADA"))
                .andExpect(jsonPath("$.history[0].previousStatus").value("EN_REVISION"))
                .andExpect(jsonPath("$.history[0].newStatus").value("REVISADA"));

        // 6. Confirmar persistencia en PostgreSQL y en GET /api/transactions/{id}
        var persistedAlert = alertRepository.findById(alertId).orElseThrow();
        assertThat(persistedAlert.getStatus()).isEqualTo(AlertStatus.REVISADA);
        assertThat(alertHistoryRepository.findByAlertIdOrderByChangedAtDescIdDesc(alertId))
                .hasSizeGreaterThanOrEqualTo(3);

        mockMvc.perform(get("/api/transactions/{id}", txId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alert.status").value("REVISADA"))
                .andExpect(jsonPath("$.history[0].note").value("Factura verificada correctamente. Operación legítima."));
    }
}
