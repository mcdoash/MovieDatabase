const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let roleSchema = Schema({
    person: {
        type: Schema.Types.ObjectId, 
        ref: "Person", 
        required: true
    },
    movie: {
        type: Schema.Types.ObjectId, 
        ref: "Movie", 
        required: true
    },
    type: {
        type: String,
        enum: ["actor", "director", "writer"],
        required: true
    }
});

module.exports = mongoose.model("Role", roleSchema);
