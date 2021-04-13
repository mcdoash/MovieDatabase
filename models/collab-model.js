const mongoose = require("mongoose");
const Schema = mongoose.Schema;
let Person = require("../models/person-model");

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
        if(!results.length) {
            Person.findById(id, callback);
        }
        else {
            let person = results[0].person1;
            person.topCollabs = results.map(result => result.person2);
    
            callback(err, person);
        }
    });
}

//update collaborator counts
collabSchema.statics.updateCollabs = function(people) {
    people.forEach(person => {
        people.forEach(collab => {
            if(person != collab) {
                this.updateOne(
                    {person1: person, person2: collab},
                    {$inc: {count: 1}},
                    {upsert: true, multi : true}
                )
                .exec();
            }
        });
    });
}

module.exports = mongoose.model("Collab", collabSchema);
