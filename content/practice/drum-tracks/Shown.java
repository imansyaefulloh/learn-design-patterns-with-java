import java.util.ArrayList;
import java.util.List;

interface Track {
}

record DrumTrack(int tempo, String drums) implements Track {
}

record VoiceTrack(String singer, int echo) implements Track {
}

class Mixer {
    private final List<Track> tracks = new ArrayList<>();

    void onDuplicateClicked(Track track) {
        if (track instanceof DrumTrack drums) {
            tracks.add(new DrumTrack(drums.tempo(), drums.drums()));
        } else if (track instanceof VoiceTrack voice) {
            tracks.add(new VoiceTrack(voice.singer(), voice.echo()));
        } else {
            throw new IllegalArgumentException("Can't duplicate " + track);
        }
    }
}
