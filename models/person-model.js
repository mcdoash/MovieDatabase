const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: true
    }
});


personSchema.statics.getPeople = function(callback) {
    this.find()
    .select("name -_id")
    .exec(callback);
}

personSchema.statics.checkPeople = function(people, callback) {
    this.find()
    .where("name").equals(people)
    .select("_id")
    .exec(callback);
}

personSchema.statics.searchPeople = function(value, callback) {
    this.find({}, {"_id": 0})
    .where("name").regex(new RegExp("^" + value, "i"))
    .select("name")
    .exec(callback);
}

personSchema.statics.getPerson = function(id, callback) {
    this.model("Collab").find()
    .where("person1").equals(id)
    .sort("-count")
    .limit(5)
    .populate("person1")
    .populate("person2")
    .exec(function(err, result) {
        if(err) console.log(err);
        console.log(result);
        //let person = result[0].person1;
        //let person.topCollabs = ;
    });
}

personSchema.methods.getRoles = function(callback){
	this.model("Role").find()
    .where("person").equals(this._id)
	.populate([{path: "movie", select: "id title"}])
	.exec(callback);
};

personSchema.statics.updateCollabs = function(people, callback) {

}

module.exports = mongoose.model("Person", personSchema);
