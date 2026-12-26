/** Sealed, so the compiler knows every kind of device. */
public sealed interface Device permits Fridge, Lamp, SolarPanel {
}
