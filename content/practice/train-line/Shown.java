class Stop {
    String name;
    Stop next;
}

class TrainLine {
    Stop first;
}

class Timetable {
    void print(TrainLine line) {
        for (Stop stop = line.first; stop != null; stop = stop.next) {
            System.out.println(stop.name);
        }
    }
}

class RouteSearch {
    boolean stopsAt(TrainLine line, String name) {
        for (Stop stop = line.first; stop != null; stop = stop.next) {
            if (stop.name.equals(name)) return true;
        }
        return false;
    }
}
