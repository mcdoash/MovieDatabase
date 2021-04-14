const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let User = require("../models/user-model");
let Review = require("../models/review-model");
let Connection = require("../models/connection-model");

router.post("/", checkUser, createUser);

router.get("/:userID", getReviews, getFollowing, sendUser);
router.patch("/:userID", auth, changeUserType);

router.get("/:userID/watchlist", getWatchlist, sendWatchlist);
router.put("/:userID/watchlist/:movieID", addMovie);
router.delete("/:userID/watchlist/:movieID", removeMovie);

router.get("/:userID/reviews", getReviews, sendReviewList);
router.get("/:userID/reviews/:reviewID", getOneReview, sendSingleReview);

router.put("/:userID/followedUsers/:followeeID", auth, addFollowedUser);
router.delete("/:userID/followedUsers/:followeeID", auth, removeFollow);

router.put("/:userID/followedPeople/:followeeID", auth, addFollowedPerson);
router.delete("/:userID/followedPeople/:followeeID", auth, removeFollow);

router.delete("/:userID/alerts/:alertID", auth, removeAlert);


/*Get a particular user*/
router.param("userID", function(req, res, next, value) {
  User.findByUsername(value, function(err, result) {
      if(err || !result) {
        req.app.locals.send404(req, res);
        return;
      }
      res.user = result;
      //show most recent first
      res.user.moviesWatched.reverse();
      next();
      return;
  });
});

function auth(req, res, next) {
  if(!req.session.loggedIn || req.session.username != res.user.username) {
    req.app.locals.send401(req, res);
    return;
  }
  else next();
  return;
}


function checkUser(req, res, next) {
  User.usernameTaken(req.body.username, function(err, taken) {
    if(err || taken) {
      res.status(409).send({error: "Username taken. Please choose another."});
      return;
    }
    next();
    return;
});
}


function createUser(req, res, next) {
  User.create(req.body, function(err, result) {
    if(err) {
        console.log(err);
        req.app.locals.send500(req, res);
        return;
    }
    console.log("New user " + result.username + " registered.");
    req.app.locals.logInUser(req, res, result);
    res.sendStatus(201);
    return;
  });
}


function changeUserType(req, res, next) {
  let newType = "contributor"
  if(res.user.type == "contributor")
    newType = "regular";

  res.user.changeType(newType, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.user = result;
    req.session.type = newType;
    res.sendStatus(200);
  });
}

/*Retrieve a specific review*/
function getOneReview(req, res, next) {
  Review.getReview(req.params.reviewID, function(err, results) {
    if(err) {
      req.app.locals.send404(req, res);
      return;
    }
    res.review = results;
    next();
    return;
  });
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
    return;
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
    res.user.peopleFollowed = results.map(result => result.followee);

    //get followed users if viewing own profile
    if(req.session.loggedIn && req.session.username == res.user.username) {
      res.user.getUsersFollowed(function(err, results) {
        if(err) {
          console.log(err);
          req.app.locals.send500(req, res);
          return;
        }
        res.user.usersFollowed = results.map(result => result.followee);
        next();
        return;
      });
    }
    else {
      next();
      return;
    }
  });
}

/*View a particular user*/
function sendUser(req, res, next) {
  res.status(200).render("pages/user.pug", {
    session: req.session, 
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
    return;
  });
}
  
/*View a particular user's watchlist*/
function sendWatchlist(req, res) {
  res.status(200).render("pages/movie-list", {
    session: req.session, 
    title: res.user.username + "'s Watchlist",
    type: "watchlist",
    movies: res.user.moviesWatched, 
    user: res.user.username
  });
}


/*View a particular user's reviews*/
function sendReviewList(req, res) {
  res.status(200).render("pages/review-list", {
    session: req.session, 
    title: res.user.username + "'s Reviews", 
    type: "users", 
    id: res.user.username, 
    reviewList: res.user.reviews
  });
}


/*View a particular review of a user*/
function sendSingleReview(req, res) {
  res.status(200).render("pages/review-list", {
    session: req.session, 
    title: res.user.username + "'s Review of " + res.review.movie.title, 
    type: "users", 
    id: res.user.username, 
    reviewList: [res.review]
  });
}


/*Add a followed person*/
function addFollowedPerson(req, res, next) {
  Connection.addFollow("Person", res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(201);
  });
}


function addFollowedUser(req, res, next) {
  Connection.addFollow("User", res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(201);
  });
}


function removeFollow(req, res, next) {
  Connection.removeFollow(res.user._id, req.params.followeeID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(200);
  });
}


function removeAlert(req, res, next) {
  res.user.removeAlert(req.params.alertID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(200);
    return;
  });
}

//movie dne?
function addMovie(req, res) {
  res.user.addMovie(req.params.movieID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(201);
  });
}


function removeMovie(req, res) {
  res.user.removeMovie(req.params.movieID, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.sendStatus(200);
  });
}


module.exports = router;