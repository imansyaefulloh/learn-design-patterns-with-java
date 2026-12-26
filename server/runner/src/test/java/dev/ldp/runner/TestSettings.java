package dev.ldp.runner;

import java.time.Duration;
import org.springframework.util.unit.DataSize;

final class TestSettings {

    /** Runtime for tests that start containers. Set SANDBOX_RUNTIME=runsc to use gVisor. */
    static final String RUNTIME = System.getenv().getOrDefault("SANDBOX_RUNTIME", "runc");

    private TestSettings() {
    }

    static SandboxProperties defaults() {
        return withTimeout(Duration.ofSeconds(10));
    }

    static SandboxProperties withTimeout(Duration timeout) {
        return with(timeout, 2);
    }

    static SandboxProperties with(Duration timeout, int maxConcurrent) {
        return new SandboxProperties("ldp-sandbox:local", RUNTIME, false, maxConcurrent, timeout,
            "512m", "1", 128, "32m", DataSize.ofKilobytes(64));
    }
}
