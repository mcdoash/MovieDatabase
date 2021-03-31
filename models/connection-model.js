const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let connectionSchema = Schema({
    follower: {
        type: Schema.Types.ObjectId, 
        ref: "User",
        required: true
    },
    followee: {
        type: Schema.Types.ObjectId, 
        refPath: "type",
        required: true
    },
    type: {
        type: String,
        enum: ["Person", "User"],
        required: true
    }
});


connectionSchema.statics.removeFollow = function(follower, followee, callback) {
    this.deleteOne({$and: [{follower: follower}, {followee: followee}]}, callback);
}

connectionSchema.statics.addFollow = function(type, follower, followee, callback) {
    this.create({type: type, follower: follower, followee: followee}, callback);
}

module.exports = mongoose.model("Connection", connectionSchema);