public class Main {

    public static void main(String[] args) {
        WordGame visitor = new WordGame("Visitor");
        visitor.showRules();

        WordGame ada = new WordGame("Ada");
        ada.play("river");

        WordGame tom = new WordGame("Tom");
        tom.play("rivre");
    }
}
