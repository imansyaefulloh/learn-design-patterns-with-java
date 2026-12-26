import java.util.ArrayList;
import java.util.List;
import java.util.function.IntConsumer;

/** Speaks up when the soil gets wetter or drier. */
public class MoistureSensor {

    private final List<IntConsumer> listeners = new ArrayList<>();
    private int last = -1;

    public void onChange(IntConsumer listener) {
        listeners.add(listener);
    }

    /** Called by the hardware. */
    public void measure(int moisture) {
        if (moisture == last) {
            return;
        }
        last = moisture;
        for (IntConsumer listener : listeners) {
            listener.accept(moisture);
        }
    }
}
