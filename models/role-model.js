const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let roleSchema = Schema({
    person: {
        type: Schema.Types.ObjectId, 
        ref: "Person", 
        required: [true, "A role must have a person."]
    },
    movie: {
        type: Schema.Types.ObjectId, 
        ref: "Movie", 
        required: [true, "A role must have a movie."]
    },
    type: {
        type: String,
        enum: ["actor", "director", "writer"],
        required: [true, "A role must have a type."]
    }
});

module.exports = mongoose.model("Role", roleSchema);