const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let connectionSchema = Schema({
    follower: {
        type: Schema.Types.ObjectId, 
        ref: "User",
        required: [true, "Connection must have a follower."]
    },
    followee: {
        type: Schema.Types.ObjectId, 
        refPath: "type",
        required: [true, "Connection must have a followee."]
    },
    type: {
        type: String,
        enum: ["Person", "User"],
        required: [true, "Connection must have a type."]
    }
});

/*Add a connection between two users/people*/
connectionSchema.statics.addFollow = function(type, follower, followee, callback) {
    let Connection = this;

    //ensure not already following
    this.exists({
        follower: follower, 
        followee: followee
    }, function(err, exists) {
        if(!exists) {
            Connection.create({type: type, follower: follower, followee: followee}, callback);
        }
        else {
            callback(err, {error: "Already following."})
        }
    })
}

/*Remove a connection between two users/people*/
connectionSchema.statics.removeFollow = function(follower, followee, callback) {
    this.deleteOne({$and: [{follower: follower}, {followee: followee}]}, callback);
}


module.exports = mongoose.model("Connection", connectionSchema);