const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: true
    },
    topCollabs: {
       type: [{type: Schema.Types.ObjectId, ref: "Person"}]
    },
    followers: {
       type: [Schema.Types.ObjectId],
       ref: "User"
    }
});

personSchema.statics.getPerson = function(id, callback) {
    this.findById(id)
    .populate("topCollabs")
    .exec(callback);
}

personSchema.methods.getRoles = function(callback){
	this.model("Role").find()
    .where("person").equals(this._id)
	.populate([{path: "movie", select: "id title"}])
	.exec(callback);
};

module.exports = mongoose.model("Person", personSchema);
