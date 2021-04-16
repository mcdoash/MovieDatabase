const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: [true, "A person must have a name."]
    }
});


/*Find a set of people to check if they exist*/
personSchema.statics.checkPeople = function(people, callback) {
    this.find()
    .where("name").equals(people)
    .select("_id")
    .exec(callback);
}


/*Find all people whose name starts with a given query*/
personSchema.statics.searchPeople = function(value, callback) {
    this.find()
    .where("name").regex(new RegExp("^" + value, "i"))
    .select("-_id name")
    .exec(callback);
}

/*Get a list of all the movies a person has appeared in*/
personSchema.methods.getRoles = function(callback){
	this.model("Role").find()
    .where("person").equals(this._id)
	.populate([{path: "movie", select: "id title"}])
	.exec(callback);
};


module.exports = mongoose.model("Person", personSchema);
