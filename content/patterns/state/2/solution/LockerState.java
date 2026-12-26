/** What a locker does right now. Each action returns the state that follows. */
public interface LockerState {

    LockerState store(String code);

    LockerState open(String code);
}
