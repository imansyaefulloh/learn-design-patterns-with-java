public class PlainParcel implements Parcel {

    private final int weightGrams;

    public PlainParcel(int weightGrams) {
        this.weightGrams = weightGrams;
    }

    @Override
    public String description() {
        return "Parcel of " + weightGrams + " g";
    }

    @Override
    public int priceInCents() {
        return 400 + weightGrams / 10;
    }
}
