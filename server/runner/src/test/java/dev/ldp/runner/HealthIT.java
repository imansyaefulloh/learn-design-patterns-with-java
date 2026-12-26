package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.util.unit.DataSize;

class HealthIT {

    @Test
    void isUpWhenDockerHasTheSandboxImage() {
        assertThat(new HealthController(settingsFor("ldp-sandbox:local")).health().getStatusCode())
            .isEqualTo(HttpStatus.OK);
    }

    @Test
    void isDownWhenTheSandboxImageIsMissing() {
        assertThat(new HealthController(settingsFor("ldp-sandbox:does-not-exist")).health().getStatusCode())
            .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
    }

    private static SandboxProperties settingsFor(String image) {
        return new SandboxProperties(image, "runc", false, 1, Duration.ofSeconds(1),
            "512m", "1", 128, "32m", DataSize.ofKilobytes(64));
    }
}
