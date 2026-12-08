package cl.revision;

import cl.revision.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class RevisionTransaccionesApplication {

    public static void main(String[] args) {
        SpringApplication.run(RevisionTransaccionesApplication.class, args);
    }
}
