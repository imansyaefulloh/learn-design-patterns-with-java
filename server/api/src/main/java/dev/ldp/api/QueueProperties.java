package dev.ldp.api;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** How many runs may be active or waiting at once. */
@ConfigurationProperties("queue")
record QueueProperties(int maxConcurrent, int maxWaiting, Duration maxWait) {
}
