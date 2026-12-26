public class Main {

    public static void main(String[] args) {
        SceneButtons buttons = new SceneButtons(new Home());

        System.out.println("Evening on");
        buttons.eveningOn();
        System.out.println("Evening off");
        buttons.eveningOff();
    }
}
