class SwimmingPool {

    int priceInCents(int age) {
        if (age < 6) {
            return 0;
        }
        if (age < 18) {
            return 350;
        }
        return 600;
    }
}
