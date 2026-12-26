package dev.ldp.api;

import java.net.http.HttpClient;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Talks to the private runner service. */
@Component
class RunnerClient {

    private static final Logger log = LoggerFactory.getLogger(RunnerClient.class);

    private final RestClient http;

    RunnerClient(RunnerProperties settings) {
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(2))
            .build());
        requests.setReadTimeout(settings.timeout());
        this.http = RestClient.builder().baseUrl(settings.url().toString()).requestFactory(requests).build();
    }

    RunResponse run(RunRequest request) {
        try {
            return http.post().uri("/internal/runs")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(RunResponse.class);
        } catch (RestClientException e) {
            // Only the error type is logged, because messages can contain parts of the request.
            log.error("The runner failed: {}", e.getClass().getSimpleName());
            throw new RunnerUnavailableException("The code runner is unavailable. Try again in a moment.");
        }
    }

    boolean isHealthy() {
        try {
            return http.get().uri("/internal/health").retrieve().toBodilessEntity().getStatusCode().is2xxSuccessful();
        } catch (RestClientException e) {
            return false;
        }
    }
}
