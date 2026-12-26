public class Parcel {

    private final int weightGrams;
    private final boolean giftWrap;
    private final boolean tracking;
    private final boolean insurance;

    public Parcel(int weightGrams, boolean giftWrap, boolean tracking, boolean insurance) {
        this.weightGrams = weightGrams;
        this.giftWrap = giftWrap;
        this.tracking = tracking;
        this.insurance = insurance;
    }

    public String description() {
        String text = "Parcel of " + weightGrams + " g";
        if (giftWrap) {
            text += ", gift wrapped";
        }
        if (tracking) {
            text += ", tracked";
        }
        if (insurance) {
            text += ", insured";
        }
        return text;
    }

    public int priceInCents() {
        int price = 400 + weightGrams / 10;
        if (giftWrap) {
            price += 350;
        }
        if (tracking) {
            price += 150;
        }
        if (insurance) {
            price += price / 10;
        }
        return price;
    }
}
