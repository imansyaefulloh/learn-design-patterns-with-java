package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class OutputCollectorTest {

    @Test
    void keepsOutputThatExactlyFitsTheLimit() {
        OutputCollector collector = new OutputCollector(5);

        assertThat(collector.collect(stream("hello"))).isEqualTo("hello");
        assertThat(collector.truncated()).isFalse();
    }

    @Test
    void cutsOutputOneByteOverTheLimit() {
        OutputCollector collector = new OutputCollector(5);

        assertThat(collector.collect(stream("hello!"))).isEqualTo("hello");
        assertThat(collector.truncated()).isTrue();
    }

    @Test
    void sharesTheLimitBetweenBothStreams() {
        OutputCollector collector = new OutputCollector(8);

        assertThat(collector.collect(stream("hello"))).isEqualTo("hello");
        assertThat(collector.collect(stream("world"))).isEqualTo("wor");
        assertThat(collector.truncated()).isTrue();
    }

    @Test
    void readsToTheEndEvenWhenTheLimitIsReachedSoTheProgramIsNeverBlocked() throws Exception {
        InputStream input = stream("x".repeat(100_000));

        new OutputCollector(10).collect(input);

        assertThat(input.read()).isEqualTo(-1);
    }

    @Test
    void neverEndsWithHalfACharacter() {
        OutputCollector collector = new OutputCollector(2);

        assertThat(collector.collect(stream("aé"))).isEqualTo("a");
    }

    private static InputStream stream(String text) {
        return new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8));
    }
}
