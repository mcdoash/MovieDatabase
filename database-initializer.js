const mongoose = require("mongoose");
const Movie = require("./models/movie-model");
const User = require("./models/user-model");
const Review = require("./models/review-model");
const Person = require("./models/person-model");
const Role = require("./models/role-model");
const Connection = require("./models/connection-model");
const Collab = require("./models/collab-model");

const faker = require("faker");
let movies = require("./movie-data-2500.json");


//build some fake users
console.log("Creating users");
let userList = [];
for(let i=0; i<100; i++) {
    let u = new User();
    u.username = faker.internet.userName();
    u.password = faker.internet.password();

    //choose random type
    if(Math.floor(Math.random()) > 0.75) 
        u.type = "contributor";
    
    u.moviesWatched = [];
    u.peopleFollowed = [];
    u.usersFollowed = [];
    u.followers = [];
    userList.push(u);
}

console.log("   Created " + userList.length + " users");


//get all people from movies
console.log("Creating people");
let peopleSet = new Set();
movies.forEach(movie => {
    movie.Actors.forEach(person => {peopleSet.add(person);});
    movie.Director.forEach(person => {peopleSet.add(person);});
    movie.Writer.forEach(person => {peopleSet.add(person);});
});

//create people
let peopleList = [];
let collabObjs = {};
let personLookup = {}; //for quick id lookup 
peopleSet.forEach(person => {
    let p = new Person();
    p.name = person;
    p.collabs = [];
    peopleList.push(p);
    collabObjs[p.name] = {};
    personLookup[p.name] = p.id;
});
console.log("   Created " + peopleList.length + " people");


//get all movies from data
console.log("Creating movies & roles, calculating collabs");
let movieList = [];
let roleList = [];

movies.forEach(movie => {
    let people = new Set();

    let m = new Movie();
    m.title = movie.Title;
    m.plot = movie.Plot;
    m.rating = movie.Rated;
    m.runtime = movie.Runtime;
    m.genre = movie.Genre;
    m.awards = movie.Awards;
    m.poster = movie.Poster;
    m.timesWatched = 0;

    if(movie.Released != "N/A")
        m.released = movie.Released;
    else
        m.released = movie.Year;

    //create roles for each person
    movie.Director.forEach(person => {
        createRole(person, m._id, "director");
        people.add(person);
    });
    movie.Writer.forEach(person => {
        createRole(person, m._id, "writer");
        people.add(person);
    });
    movie.Actors.forEach(person => {
        createRole(person, m._id, "actor");
        people.add(person);
    });
    addCollabs(people);

    movieList.push(m);
});

function createRole(person, movie, type) {
    let r = new Role();
    r.movie = movie;
    r.type = type;
    
    r.person = personLookup[person];
    roleList.push(r);
}

//update collaboration count
function addCollabs(people) {
    people.forEach(person => {
        //add each person as a collaborator
        people.forEach(collab => {
            if(person != collab) {
                if(!collabObjs[person][collab])
                    collabObjs[person][collab] = 1;
                else 
                    collabObjs[person][collab]++;
            }
        });
    });
}
console.log("   Created " + movieList.length + " movies and " + roleList.length + " roles");


//set collab property of each person
console.log("Saving collaborator lists");
let collabList = [];
peopleList.forEach(person => {
    for(const [collab, num] of Object.entries(collabObjs[person.name])) {
        let c = new Collab;
        c.person1 = person._id;
        c.person2 = personLookup[collab];
        c.count = num;
        collabList.push(c);
    }
});
console.log("   Created " + collabList.length + " collabs");


//set user's following and watchlist
console.log("Creating connections");
let networkList = [];
userList.forEach(user => {
    let movieNum = Math.floor(Math.random() * 20);
    let moviesAdded = 0;
    while(moviesAdded < movieNum) {
        let i = Math.floor(Math.random() * movieList.length);

        if(!user.moviesWatched.includes(movieList[i]._id)) {
            user.moviesWatched.push(movieList[i]._id);
            moviesAdded++;
            movieList[i].timesWatched++;
        }
    }

    let personNum = Math.floor(Math.random() * 30);
    let peopleAdded = 0;
    while(peopleAdded < personNum) {
        let n = new Connection;
        n.type = "Person";
        n.follower = user._id;

        let i = Math.floor(Math.random() * peopleList.length);
        
        if(!user.peopleFollowed.includes(peopleList[i]._id)) {
            n.followee = peopleList[i]._id;
            networkList.push(n);
            peopleAdded++;
        }
    }

    let userNum = Math.floor(Math.random() * 30);
    let usersAdded = 0;

    while(usersAdded < userNum) {
        let n = new Connection;
        n.type = "User";
        n.follower = user._id;

        let i = Math.floor(Math.random() * userList.length);

        if(!user.usersFollowed.includes(userList[i]._id) && userList[i]._id != user._id) {
            n.followee = userList[i]._id;
            networkList.push(n);
            usersAdded++;
        }
    }
});
console.log("   Created " + networkList.length + " connections");


//make some fake reviews
console.log("Creating reviews");
let reviewList = [];

movieList.forEach(movie => {
    //pick a random amount of reviews
    let n = Math.floor(Math.random() * 30);
    movie.reviewNum = n;
    
    let totalScore = 0;

    for(let i=0; i<n; i++) {
        let r = new Review();
        r.movie = movie._id;
    
        //assign a random user
        let x = Math.floor(Math.random() * userList.length);
        user = userList[x];
        r.author = user._id;
        
        //add movie to authors watchlist if not already
        if(!user.moviesWatched.includes(movie._id)) {
            user.moviesWatched.push(movie);
            movie.timesWatched++;
        }
    
        r.score = Math.floor(Math.random() * 10 + 1);
        totalScore += r.score;
    
        //decide review type
        if(Math.random() > 0.5) {
            r.summary = faker.lorem.sentence();
            r.text = faker.lorem.paragraphs($nb = 2);
        }
        reviewList.push(r);
    }
    if(n > 0) movie.avgRating = totalScore/n;
});
console.log("   Created " + reviewList.length + " reviews");

//define test user data
userList[0].username = "TestUser1";
userList[0].password = "password";
//follow testuser2
let n1 = new Connection;
n1.type = "User";
n1.follower = userList[0];
n1.followee = userList[1]._id;
networkList.push(n1);

userList[1].username = "TestUser2";
userList[1].password = "password";
let n2 = new Connection;
//follow testuser1
n2.type = "User";
n2.follower = userList[1];
n2.followee = userList[0]._id;
networkList.push(n2);

//make sure no duplicates in watchlist
userList.forEach(user => {
    user.moviesWatched = [...new Set(user.moviesWatched)];
});


mongoose.connect("mongodb://localhost/moviedb", {useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true});
let db = mongoose.connection;

db.on("error", console.error.bind(console, "Connection error"));

db.once("open", function() { 
    mongoose.connection.db.dropDatabase(function(err, result){
		if(err){
			console.log("Error dropping database: " + err);
			return;
        }
        console.log("\nRecreating database");

        let insertions = 0;
        let totalInsertions = 7;

		Person.insertMany(peopleList, function(err,result){
            if(err) throw err;
            console.log("   All people saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        Collab.insertMany(collabList, function(err,result){
            if(err) throw err;
            console.log("   All collabs saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        Movie.insertMany(movieList, function(err,result){
            if(err) throw err;
            console.log("   All movies saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        Role.insertMany(roleList, function(err,result){
            if(err) throw err;
            console.log("   All roles saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        User.insertMany(userList, function(err,result){
            if(err) throw err;
            console.log("   All users saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        Review.insertMany(reviewList, function(err,result){
            if(err) throw err;
            console.log("   All reviews saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });

        Connection.insertMany(networkList, function(err,result){
            if(err) throw err;
            console.log("   All connections saved");
            insertions++;
            if(insertions == totalInsertions)
                endInit();
        });
    });
});

function endInit() {
    console.log("\nAll resources saved (finished)")
    mongoose.connection.close()
}