public class ParcelLocker {

    private LockerState state = new Empty();

    public void store(String code) {
        state = state.store(code);
    }

    public void open(String code) {
        state = state.open(code);
    }
}
