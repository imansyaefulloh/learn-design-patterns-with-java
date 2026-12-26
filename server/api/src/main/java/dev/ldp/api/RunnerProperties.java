package dev.ldp.api;

import java.net.URI;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Where the runner is, and how long to wait for it. */
@ConfigurationProperties("runner")
record RunnerProperties(URI url, Duration timeout) {
}
