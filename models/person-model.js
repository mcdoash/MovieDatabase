const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: true
    },
    topCollabs: {
       type: [Schema.Types.ObjectId]
    }/*,
    followers: {
       type: [Schema.Types.ObjectId]
    }*/
});

module.exports = mongoose.model("Person", personSchema);
