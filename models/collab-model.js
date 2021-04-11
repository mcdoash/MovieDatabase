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

collabSchema.statics.getPerson = function(id, callback) {
    this.find()
    .where("person1").equals(id)
    .sort("-count")
    .limit(5)
    .populate("person1")
    .populate("person2")
    .exec(function(err, results) {
        if(err) console.log(err);
        let person = results[0].person1;
        person.topCollabs = results.map(result => result.person2);
        callback(err, person);
    });
}

//new
collabSchema.statics.updateCollabs = function(people, callback) {
    people.forEach(person => {
        
        this.updateMany()
        .where("person1").equals(person)
        .where("person2").in(people)
        .exec(callback);
    });
}

module.exports = mongoose.model("Collab", collabSchema);
