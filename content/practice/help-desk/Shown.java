class HelpDesk {
    private final Handbook handbook = new Handbook();
    private final ChatBot chatBot = new ChatBot();
    private final Colleague colleague = new Colleague();

    /** Each helper returns null if it has no answer. */
    String answer(String question) {
        String answer = handbook.lookUp(question);
        if (answer == null) {
            answer = chatBot.reply(question);
            if (answer == null) {
                answer = colleague.ask(question);
                if (answer == null) {
                    answer = "Sorry, nobody knows.";
                }
            }
        }
        return answer;
    }
}
