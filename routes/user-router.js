const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
const ObjectId= require("mongoose").Types.ObjectId;
let User = require("../models/user-model");
let Review = require("../models/review-model");
let Connection = require("../models/connection-model");

//create a new user
router.post("/", checkUser, createUser);

//get a user's profile
router.get("/:userID", checkFollowing, getReviews, getFollowing, sendUser);

//change a user's type
router.patch("/:userID", auth, changeUserType);

//get a user's watchlist
router.get("/:userID/watchlist", getWatchlist, sendWatchlist);
//add a movie to a user's watchlist
router.put("/:userID/watchlist/:movieID", auth, addMovie);
//remove a movie from a user's watchlist
router.delete("/:userID/watchlist/:movieID", auth, removeMovie);

//get a user's review list
router.get("/:userID/reviews", getReviews, sendReviewList);
//get a specific review a user made
router.get("/:userID/reviews/:reviewID", getOneReview, sendSingleReview);

//add a new user to a user's following list
router.put("/:userID/followedUsers/:followeeID", auth, addFollowedUser);
//remove a user from a user's following list
router.delete("/:userID/followedUsers/:followeeID", auth, removeFollow);

//add a new person to a user's following list
router.put("/:userID/followedPeople/:followeeID", auth, addFollowedPerson);
//remove a person from a user's following list
router.delete("/:userID/followedPeople/:followeeID", auth, removeFollow);

//remove an alert from a user's alert list
router.delete("/:userID/alerts/:alertID", auth, removeAlert);


/*Get a particular user*/
router.param("userID", function(req, res, next, value) {
  User.findByUsername(value.toLowerCase(), function(err, result) {
      if(err || !result) {
        req.app.locals.send404(req, res);
        return;
      }
      res.user = result;
      //show most recent first
      res.user.moviesWatched.reverse();
      next();
  });
});


/*Check if logged in user is the user whose data is requested to change*/
function auth(req, res, next) {
  if(!req.session.loggedIn || req.session.username != res.user.username) {
    res.status(401).send({error: "Non-Authorized Request. Log in to the correct account to continue."});
    return;
  }
  next();
}


/*Check if the requested username already exists*/
function checkUser(req, res, next) {
  User.usernameTaken(req.body.username, function(err, taken) {
    if(err || taken) {
      res.status(409).send({error: "Username taken. Please choose another."});
      return;
    }
    next();
  });
}

/*Create a new user with a given username and password*/
function createUser(req, res) {
  User.create(req.body, function(err, result) {
    if(err) {
        console.log(err);
        res.status(500).send({error: "Internal Server Error. Could not register user."});
        return;
    }
    console.log("New user " + result.username + " registered.");
    req.app.locals.logInUser(req, res, result);
    res.sendStatus(201);
  });
}


/*Change a user's type*/
function changeUserType(req, res) {
  let newType = "contributor"
  if(res.user.type == "contributor") {
    newType = "regular";
  }

  res.user.changeType(newType, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not change type."});
      return;
    }
    res.user = result;
    req.session.type = newType;
    res.sendStatus(200);
  });
}


/*Retrieve a specific review*/
function getOneReview(req, res, next) {
  Review.getReview(req.params.reviewID, function(err, result) {
    if(err) {
      req.app.locals.send404(req, res);
      return;
    }
    res.review = result;
    next();
  });
}


/*Check if current user is following the requested user*/
function checkFollowing(req, res, next) {
  //if logged in and not own profile
  if(req.session.loggedIn && !(req.session.username == res.user.username)) {
      User.isFollowing(req.session.username, res.user._id, function(err, result) {
          if(err) {
              console.log(err);
              req.app.locals.send500(req, res);
              return;
          }
          res.following = result;
          next();
      });
  }
  else {
      next();
  }
}


/*Get all of a user's reviews*/
function getReviews(req, res, next) {
  Review.getUserReviews(res.user._id, function(err, results) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.user.reviews = results;
    next();
  });
}


/*Get a user's following list*/
function getFollowing(req, res, next) {
  res.user.getPeopleFollowed(function(err, results) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.user.peopleFollowed = results;

    //get followed users if viewing own profile
    if(req.session.loggedIn && req.session.username == res.user.username) {
      res.user.getUsersFollowed(function(err, results) {
        if(err) {
          console.log(err);
          req.app.locals.send500(req, res);
          return;
        }
        res.user.usersFollowed = results;
        next();
      });
    }
    else {
      next();
    }
  });
}


/*View a particular user*/
function sendUser(req, res) {
  res.status(200).render("user", {
    session: req.session, 
    following: res.following,
    title: res.user.username, 
    user: res.user});
}
  

/*Fully populate a user's watchlist*/
function getWatchlist(req, res, next) {
  res.user.populateMovies(function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.user = result; 
    next();
  });
}
  

/*View a particular user's watchlist*/
function sendWatchlist(req, res) {
  res.status(200).render("movie-list", {
    session: req.session, 
    title: res.user.username + "'s Watchlist",
    type: "watchlist",
    movies: res.user.moviesWatched, 
    user: res.user.username
  });
}


/*View a particular user's reviews*/
function sendReviewList(req, res) {
  res.status(200).render("review-list", {
    session: req.session, 
    title: res.user.username + "'s Reviews", 
    type: "users", 
    id: res.user.username, 
    reviewList: res.user.reviews
  });
}


/*View a particular review of a user*/
function sendSingleReview(req, res) {
  res.status(200).render("review-list", {
    session: req.session, 
    title: res.user.username + "'s Review of " + res.review.movie.title, 
    type: "users", 
    id: res.user.username, 
    reviewList: [res.review]
  });
}


/*Add a followed person*/
function addFollowedPerson(req, res) {
  //check if valid request
  if(!ObjectId.isValid(req.params.followeeID)) {
    res.status(400).send({error: "Bad request. Invalid person ID."});
    return;
  }
  Connection.addFollow("Person", res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not follow person."});
      return;
    }
    if(result.error) {
      res.status(400).send(result);
      return;
    }
    res.sendStatus(201);
  });
}


/*Add a followed user*/
function addFollowedUser(req, res) {
  //check if valid request
  if(!ObjectId.isValid(req.params.followeeID)) {
    res.status(400).send({error: "Bad request. Invalid user ID."});
    return;
  }
  Connection.addFollow("User", res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not follow user."});
      return;
    }
    if(result.error) {
      res.status(400).send(result);
      return;
    }
    res.sendStatus(201);
  });
}


/*Remove a follow*/
function removeFollow(req, res) {
  //check if valid request
  if(!ObjectId.isValid(req.params.followeeID)) {
    res.status(400).send({error: "Bad request. Invalid follow ID."});
    return;
  }
  Connection.removeFollow(res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not unfollow person/user."});
      return;
    }
    if(result.deletedCount == 0) {
      res.status(404).send({error: "Followed user or person does not exist or is not already followed."});
      return;
    }
    res.sendStatus(200);
  });
}


/*Remove an alert*/
function removeAlert(req, res, next) {
  //check if valid request
  if(!ObjectId.isValid(req.params.alertID)) {
    res.status(400).send({error: "Bad request. Invalid alert ID."});
    return;
  }
  res.user.removeAlert(req.params.alertID, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not remove alert."});
      return;
    }
    if(result.nModified == 0) {
      res.status(404).send({error: "Requested alert does not exist."});
      return;
    }
    res.sendStatus(200);
  });
}


/*Add a movie to a user's watchlist*/
function addMovie(req, res) {
  //check if valid request
  if(!ObjectId.isValid(req.params.movieID)) {
    res.status(400).send({error: "Bad request. Invalid movie ID."});
    return;
  }
  res.user.addMovie(req.params.movieID, function(err, result) {
    if(err) {
        console.log(err);
        res.status(500).send({error: "Internal Server Error. Could not add movie."});
        return;
    }
    if(result.nModified == 0) {
      res.status(404).send({error: "Requested movie does not exist or is already in watchlist."});
      return;
    }
    res.sendStatus(201);
  });
}


function removeMovie(req, res) {
  //check if valid request
  if(!ObjectId.isValid(req.params.movieID)) {
    res.status(400).send({error: "Bad request. Invalid movie ID."});
    return;
  }
  res.user.removeMovie(req.params.movieID, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not remove movie."});
      return;
    }
    if(result.nModified == 0) {
      res.status(404).send({error: "Requested movies does not exist or is not in watchlist."});
      return;
    }
    res.sendStatus(200);
  });
}


module.exports = router;