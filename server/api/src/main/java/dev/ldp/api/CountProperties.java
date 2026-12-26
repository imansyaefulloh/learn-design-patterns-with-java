package dev.ldp.api;

import java.nio.file.Path;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** The folder that holds the lesson totals. */
@ConfigurationProperties("counts")
record CountProperties(Path folder) {
}
