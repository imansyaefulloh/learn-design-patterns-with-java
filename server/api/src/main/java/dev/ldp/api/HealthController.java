package dev.ldp.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Reports whether learners can run code. */
@RestController
class HealthController {

    private final RunnerClient runner;

    HealthController(RunnerClient runner) {
        this.runner = runner;
    }

    record Health(String status, String runner) {
    }

    @GetMapping("/api/health")
    ResponseEntity<Health> health() {
        return runner.isHealthy()
            ? ResponseEntity.ok(new Health("UP", "UP"))
            : ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(new Health("DOWN", "DOWN"));
    }
}
