interface Plant {
    int litersPerWeek();
    int priceInCents();
    String careTip();
}

record Tree(int heightInCm) implements Plant {
    public int litersPerWeek() { return heightInCm / 20; }
    public int priceInCents() { return heightInCm * 40; }
    public String careTip() { return "Cut it in winter"; }
}

record Cactus(int spines) implements Plant {
    public int litersPerWeek() { return 0; }
    public int priceInCents() { return 900; }
    public String careTip() { return "Don't touch it"; }
}
