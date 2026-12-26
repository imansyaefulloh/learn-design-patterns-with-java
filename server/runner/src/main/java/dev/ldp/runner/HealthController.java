package dev.ldp.runner;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Reports whether Docker is reachable and has the sandbox image. */
@RestController
class HealthController {

    private static final Logger log = LoggerFactory.getLogger(HealthController.class);
    private static final long REUSE_NANOS = Duration.ofSeconds(5).toNanos();

    private final SandboxProperties settings;
    private long checkedAt;
    private boolean checked;
    private boolean up;

    HealthController(SandboxProperties settings) {
        this.settings = settings;
    }

    /** Reuses a recent answer, because visitors can trigger this check through the public API. */
    @GetMapping("/internal/health")
    synchronized ResponseEntity<Map<String, String>> health() {
        if (!checked || System.nanoTime() - checkedAt > REUSE_NANOS) {
            up = imageIsAvailable();
            checked = true;
            checkedAt = System.nanoTime();
        }
        return ResponseEntity.status(up ? 200 : 503).body(Map.of("status", up ? "UP" : "DOWN"));
    }

    private boolean imageIsAvailable() {
        try {
            Docker.run(List.of("docker", "image", "inspect", "--format", "{{.Id}}", settings.image()));
            return true;
        } catch (SandboxException e) {
            log.warn("Sandbox image {} is not available: {}", settings.image(), e.getMessage());
            return false;
        }
    }
}
