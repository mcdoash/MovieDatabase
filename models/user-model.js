const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let userSchema = Schema({
    username: {
        type: String,
        unique: true,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    type: {
        type: String,
        default: "regular",
        enum: ["regular", "contributor"]
    },
    moviesWatched: {
        type: [{type: Schema.Types.ObjectId, ref: "Movie"}]
    },
    usersFollowed: {
        type: [{type: Schema.Types.ObjectId, ref: "User"}]
    },
    peopleFollowed: {
        type: [{type: Schema.Types.ObjectId, ref: "Person"}]
    },
    followers: {
        type: [{type: Schema.Types.ObjectId, ref: "User"}]
    },
    alerts: [{
        id: {
            type: String,
            required: true
        },
        type: {
            type: String,
        },
        sender: {
            type: Schema.Types.ObjectId,
            required: true
        },
        item: {
            type: Schema.Types.ObjectId,
            required: true
        }
    }]
});

userSchema.statics.findByUsername = function(username, callback) {
    this.findOne({username: new RegExp(username, 'i')})
    .select("-password")
    .populate({path: "moviesWatched", select: "id title poster"})
    .populate({path: "peopleFollowed", select: "id name"})
    .populate({path: "usersFollowed", select: "id username"})
    .exec(callback);
}

userSchema.methods.populateMovies = function(callback) {
    this.populate({path: "moviesWatched", select: "-plot -similarMovies"})
    .execPopulate(callback);
}

userSchema.statics.login = function(username, password, callback) {
    this.findOne({$and: [{username: username}, {password: password}]}, callback);
}

userSchema.statics.removePerson = function(user, person, callback) {
    this.updateOne({_id: user}, {$pull: {peopleFollowed: person}}, callback);
}

userSchema.statics.removeUser = function(user, otherUser, callback) {
    this.updateOne({_id: user}, {$pull: {usersFollowed: otherUser}}, callback);
}

module.exports = mongoose.model("User", userSchema);
