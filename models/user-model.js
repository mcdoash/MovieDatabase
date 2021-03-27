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
        default: "regular"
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

module.exports = mongoose.model("User", userSchema);
