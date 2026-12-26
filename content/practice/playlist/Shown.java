import java.util.ArrayList;
import java.util.List;

record Song(String title, int seconds) {
}

class Playlist {
    private final List<Song> songs = new ArrayList<>();
    private final List<Playlist> playlists = new ArrayList<>();

    int seconds() {
        int total = 0;
        for (Song song : songs) {
            total += song.seconds();
        }
        for (Playlist playlist : playlists) {
            total += playlist.seconds();
        }
        return total;
    }
}
