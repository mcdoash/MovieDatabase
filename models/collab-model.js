const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let collabSchema = Schema({
    person1: {
        type: Schema.Types.ObjectId, 
        ref: "Person",
        required: true
    },
    person2: {
        type: Schema.Types.ObjectId, 
        ref: "Person",
        required: true
    },
    count: {
        type: Number,
        default: 1,
        min: 1
    }
});

module.exports = mongoose.model("Collab", collabSchema);
