const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: true
    },
    moviesDirected: {
        type: [Schema.Types.ObjectId]
    },
    moviesWritten: {
        type: [Schema.Types.ObjectId]
    },
    moviesStarred: {
        type: [Schema.Types.ObjectId]
    },
    topCollabs: {
       type: [Schema.Types.ObjectId]
    },
    followers: {
       type: [Schema.Types.ObjectId]
    }
});

module.exports = mongoose.model("Person", personSchema);
