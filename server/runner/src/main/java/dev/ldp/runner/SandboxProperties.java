package dev.ldp.runner;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

/** Settings for sandbox containers. None of these ever come from a request. */
@ConfigurationProperties("sandbox")
record SandboxProperties(
    String image,
    String runtime,
    boolean requireGvisor,
    int maxConcurrent,
    Duration timeout,
    String memory,
    String cpus,
    int pidsLimit,
    String tempSize,
    DataSize maxOutput) {
}
