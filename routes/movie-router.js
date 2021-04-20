const express = require('express');
let router = express.Router();

const mongoose = require("mongoose");
let Movie = require("../models/movie-model");
let Person = require("../models/person-model");
let User = require("../models/user-model");
let Connection = require("../models/connection-model");
let Collab = require("../models/collab-model");

router.use(express.json());
router.use(express.urlencoded({extended: true}));

//get movie list
router.get("/", queryParser, loadMovies, sendMovies);

//add a new movie
router.post("/", authContibute, checkPeople, saveMovie, createRoles, sendNewMovie, updateCollabs, getPeopleFollowers, updatePeopleFollowers);

//get a particular movie
router.get("/:movieid", getPeople, getSomeReviews, getSimilar, checkWatched, sendSingleMovie);

//get a particular movie's reviews
router.get("/:movieid/reviews", getAllReviews, sendReviews);

//add a review to a movie
router.post("/:movieid/reviews", auth, saveReview, getUserFollowers, updateUserFollowers);


/*Get a particular movie*/
router.param("movieid", function(req, res, next, value) {
    Movie.findById(value, function(err, result) {
        if(err || !result) {
          req.app.locals.send404(req, res);
          return;
        }
        res.movie = result;
        next();
    });
});


/*Format query parameters*/
function queryParser(req, res, next) {
    //set title based on if params present
    if(!req.query.title && !req.query.genre &&!req.query.person) {
        res.title = "Top Movies";
    }
    else {
        res.title = "Search Movies";
    }

    //ensure page is a number and default to 1 is undefined
    try {
        if(!req.query.page || req.query.page < 1)  {
            req.query.page = 1;
        }
        req.query.page = Number(req.query.page);
    }
    catch {
        req.query.page = 1;
    }

    //set other undefined query params to empty string
    if(!req.query.title) {
        req.query.title = "";
    }

    if(!req.query.person)  {
        req.query.person = "";
    }

    if(!req.query.genre)  {
        req.query.genre = "";
    }

    next();
}

/*Get movies matching query*/
function loadMovies(req, res, next) {
   Movie.getMovies(req.query, function(err, results){
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
        }
        res.resultNum = results.resultNum;
        res.movies = results.movies;
        next();
    });
}

/*Send the list of matching movies*/
function sendMovies(req, res) {
    //define pagination data
    let section = {total: res.resultNum, page: req.query.page}
  
    res.status(200).render("movie-list", {
        session: req.session, 
        title: res.title,
        type: req.type, 
        section: section,
        movies: res.movies
    });
}
  

/*Get all people who appeared in the movie*/
function getPeople(req, res, next) {
    res.movie.getPeople(function(err, results) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
        }
        res.movie.directors = results.directors;
        res.movie.writers = results.writers;
        res.movie.actors = results.actors;

        next();
    });
}

/*Get a movie's 5 most recent reviews*/
function getSomeReviews(req, res, next) {
    res.movie.getRecentReviews(function(err, result) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
          }
          res.movie.reviews = result;
          next();
    });
}

/*Get a list of similar movies*/
function getSimilar(req, res, next) {
    res.movie.getSimilar(function(err, result) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
          }
          res.movie.similarMovies = result;
          next();
    });
}

/*Check if current user has this movie in their watchlist*/
function checkWatched(req, res, next) {
    if(req.session.loggedIn) {
        User.hasWatched(req.session.username, res.movie._id, function(err, result) {
            if(err) {
                console.log(err);
                req.app.locals.send500(req, res);
                return;
            }
            res.watched = result;
            next();
        });
    }
    else {
        res.watched = false;
        next();
    }
}

/*Show a particular movie*/
function sendSingleMovie(req, res) {
    res.status(200).render("movie", {
        session: req.session, 
        watched: res.watched,
        title: res.movie.title, 
        movie: res.movie
    });
}
  

/*Get all of the movie's reviews*/
function getAllReviews(req, res, next) {
    res.movie.getReviews(function(err, result) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
          }
          res.movie.reviews = result;
          next();
    });
}

/*View a particular movie's reviews*/
function sendReviews(req, res) {
    res.status(200).render("review-list", {
      session: req.session, 
      title: "Reviews for " + res.movie.title, 
      type: "movies", 
      id: res.movie.id,
      reviewList: res.movie.reviews
    });
}


/*Ensure movie creation is done by a contributor*/
function authContibute(req, res, next) {
    if(!req.session.loggedIn || req.session.type != "contributor") {
        res.status(401).send({error: "You must be a contributor to create a movie."});
        return;
    }
    next();
}

/*Make sure all inputed people names are real people*/
function checkPeople(req, res, next) {
    res.people = {};

    //check and get writers
    Person.checkPeople(req.body.writers, function(err, result) {
        if(err) {
            console.log(err);
            res.status(500).send({error: "Internal Server Error. Could not check writers."});
            return;
        }
        //invalid writer input
        if(result.length != req.body.writers.length) {
            res.status(400).send({error: "Invalid writer input."});
            return
        }
        res.people.writers = result;

        //check and get directors
        Person.checkPeople(req.body.directors, function(err, result) {
            if(err) {
                console.log(err);
                res.status(500).send({error: "Internal Server Error. Could not check directors."});
                return;
            }
            //invalid director input
            if(result.length != req.body.directors.length) {
                res.status(400).send({error: "Invalid director input."});
                return
            }
            res.people.directors = result;

            //check and get actors
            Person.checkPeople(req.body.actors, function(err, result) {
                if(err) {
                    console.log(err);
                    res.status(500).send({error: "Internal Server Error. Could not check actors."});
                    return;
                }
                //invalid actor input
                if(result.length != req.body.actors.length) {
                    res.status(400).send({error: "Invalid actor input."});
                    return
                }
                res.people.actors = result;
                next();
            });
        });
    });
}


/*reate a new movie*/
function saveMovie(req, res, next) {
    Movie.create(req.body, function(err, result) {
        if(err) {
            if(err._message == "Movie validation failed") {
                res.status(400).send({error: "Bad request. Invalid movie data."});
            }
            else {
                console.log(err);
                req.app.locals.send500(req, res);
            }
            return;
        }
        res.movie = result;
        console.log("New movie '" + result.title + "' created.");
        next();
    });
}

/*Create a movie's roles*/
function createRoles(req, res, next) {
    res.movie.createRoles(res.people, function(err, result) {
        if(err) {
            console.log(err);
            //delete newly created movie if roles cannot be created
            Movie.findByIdAndDelete(res.movie._id, function(err, result) {
                if(err) console.log(err);
                res.status(500).send({error: "Internal Server Error. Could not create movie roles."});
                return;
            });
        }
        next();
    });
}

/*Send the ID of the newly created movie*/
function sendNewMovie(req, res, next) {
    res.status(201).send({id: res.movie._id});
    next();
}

/*Update collaboration counts of all the people in the new movie*/
function updateCollabs(req, res, next) {
    //make an array of the ids of all the people in the movie
    let people = [];
    people = people.concat(res.people.directors);
    people = people.concat(res.people.writers);
    people = people.concat(res.people.actors);
    people = people.map(person => person._id);
    res.people = people;

    //async update collabs
    Collab.updateCollabs(people);
    next();
}

/*Get lists of all the people in the new movie's followers*/
function getPeopleFollowers(req, res, next) {
    Person.getFollowers(res.people, function(err, results) {
        if(err) {
            console.log(err);
            return;
        }
        res.followList = results;
        next();
    });
}

/*Send an alert to all the followers of people who appeared in a new movie*/
function updatePeopleFollowers(req, res) { 
    //update each person's followers
    for (const [person, followers] of Object.entries(res.followList)) {
        let alert = {
            senderType: "Person",
            sender: person,
            itemType: "Movie",
            item: res.movie._id
        };
        User.sendAlert(followers, alert);
    }
}


/*Make sure user is logged in before creating a review*/
function auth(req, res, next) {
    if(!req.session.loggedIn) {
        res.status(401).json({error: "Non-Authorized Request. Log in to create a review."});
        return;
    }
    //find review author
    User.findByUsername(req.session.username, function(err, result) {
        if(err || !result) {
            res.status(404).send({error: "Review author Not Found."});
            return;
        }
        res.user = result;
        next();
    });
}

/*Save a new review of a movie*/
function saveReview(req, res, next) {
    let review = {...req.body};
    review.author = res.user._id;

    res.movie.createReview(review, function(err, result) {
        if(err) {
            if(err._message == "Review validation failed") {
                res.status(400).send({error: "Bad request. Invalid review data."});
            }
            else {
                console.log(err);
                res.status(500).send({error: "Internal Server Error. Could not create review."});
            }
            return;
        }
        res.review = result;

        //update the movie's average
        res.movie.updateAvg(function(err, result) {
            if(err) {
                console.log(err);
                res.status(500).send({error: "Internal Server Error. Could not update movie's average."});
                return;
            }
            console.log("New review for '" + res.movie.title + "' created.");
            res.sendStatus(201);
            next();
        });
    });
}

/*Get the review author's followers*/
function getUserFollowers(req, res, next) {
    res.user.getFollowers(function(err, results) {
        if(err) {
            console.log(err);
            return;
        }
        res.followers = results.map(result => result.follower);
        next();
    });
}

/*Send alerts to all of the review author's followers*/
function updateUserFollowers(req, res) { 
    let alert = {
        senderType: "User",
        sender: res.user._id,
        itemType: "Review",
        item: res.review._id
    };
    User.sendAlert(res.followers, alert);
}

module.exports = router;