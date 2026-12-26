class Photo {
    String draw() {
        return "photo";
    }
}

class FramedPhoto extends Photo {
    @Override
    String draw() {
        return "frame(" + super.draw() + ")";
    }
}

class SepiaPhoto extends Photo {
    @Override
    String draw() {
        return "sepia(" + super.draw() + ")";
    }
}

class FramedSepiaPhoto extends SepiaPhoto {
    @Override
    String draw() {
        return "frame(" + super.draw() + ")";
    }
}
