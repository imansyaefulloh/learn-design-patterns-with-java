import java.util.ArrayList;
import java.util.List;

interface Track { }

class DrumTrack implements Track {
    int tempo;
    DrumTrack(int tempo) { this.tempo = tempo; }
}

class VoiceTrack implements Track {
    int echo;
    VoiceTrack(int echo) { this.echo = echo; }
}

class Mixer {
    private final List<Track> tracks = new ArrayList<>();

    void onDuplicateClicked(Track track) {
        if (track instanceof DrumTrack drums) {
            tracks.add(new DrumTrack(drums.tempo));
        } else if (track instanceof VoiceTrack voice) {
            tracks.add(new VoiceTrack(voice.echo));
        } else {
            throw new IllegalArgumentException("Can't duplicate " + track);
        }
    }
}
