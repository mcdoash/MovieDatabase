const express = require("express");
let app = express();

const pug = require("pug");
app.set("view engine", "pug");

const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost/moviedb", {
  useNewUrlParser: true, 
  useUnifiedTopology: 
  true, useCreateIndex: true,
  useFindAndModify: false
});

let db = mongoose.connection;

let User = require("./models/user-model");
let Movie = require("./models/movie-model");
let Person = require("./models/person-model");


const session = require("express-session");
app.use(
  session({
    secret: "It's a secret to everybody.",
    resave: true, 
    saveUninitialized: false
  })
);


app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({extended: true}));


let movieRouter = require("./routes/movie-router");
let userRouter = require("./routes/user-router");
let personRouter = require("./routes/person-router");
app.use("/movies", movieRouter);
app.use("/users", userRouter);
app.use("/people", personRouter);


app.post("/login", login);
app.get("/contribute", sendContribute);


/* Get Homepage */
app.get("/", function(req, res) {
  if(req.session.loggedIn) sendHomepage(req, res);
  else sendIndex(req, res);
  return;
});

function sendIndex(req, res) {
  Movie.getPopular(function(err, result) {
    if(err) console.log(err);
    res.status(200).render("pages/index", {
      session: req.session, 
      title: "Movie Database",
      movies: result
    });
  });
}

function sendHomepage(req, res) {
  User.getInfo(req.session.username, function(err, user) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    //change to recs
    user.getSuggestions(function(err, result) {
      if(err) {
        console.log(err);
        req.app.locals.send500(req, res);
        return;
      }
      res.status(200).render("pages/homepage", {
        session: req.session, 
        title: "Movie Database", 
        user: user,
        recs: result
      });
    });
  });
  
}

/*Get login page*/
app.get("/login", function(req, res) {
  if(req.session.loggedIn) {
    req.app.locals.send400(req, res);
    return;
  }
  res.status(200).render("pages/signin", {
    session: req.session, 
    title: "Log In"
  });
});


/*Login user and redirect to homepage*/
function login(req, res) {
  if(req.session.loggedIn) {
    req.app.locals.send400(req, res);
    return;
  }
  User.login(req.body.username, req.body.password, function(err, result) {
    if(err) 
      console.log(err);
    else if(result) 
      req.app.locals.logInUser(req, res, result);
    else 
      res.status(401).send({error: "Invalid credentials."});
    return;
  });
  
}

app.locals.logInUser = function(req, res, user) {
  req.session.loggedIn = true;
  req.session.username = user.username;
  console.log(req.session.username + " logged in.")
  res.sendStatus(200);
  return;
}

/*Logout user and redirect to homepage*/
app.get("/logout", function(req, res) {
  //simulate logging off user
  if(req.session.loggedIn) {
    console.log(req.session.username + " logged off.");
    req.session.destroy();

    res.statusCode = 200;
    res.redirect("/");
    return;
  }
  else {
    req.app.locals.send401(req, res);
    return;
  }
});


//!! only logged in users - auth
/*View the contribution page*/
function sendContribute(req, res) {
  User.getType(req.session.username, function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.status(200).render("pages/contribute", {
      session: req.session,
      userType: result.type, 
      title: "Contribute"
    });
  });
}


/*View the advanced search page*/
app.get("/search", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/search.pug", {
    session: req.session, 
    title: "Advanced Search"
  }));
});


/*Show the 404 page*/
app.locals.send404 = function(req, res) {
  if(req.accepts("html")) {
    res.status(404).render("pages/error", {
      session: req.session, 
      title: "404",
      error: "404: Resource Not Found"
    });
  }
  else if(req.accepts("json")) {
    res.status(404).send({error: "Resource Not Found"});
  }
}

/*Show the 400 page*/
app.locals.send400 = function(req, res) {
  if(req.accepts("html")) {
    res.status(404).render("pages/error", {
      session: req.session, 
      title: "400",
      error: "400: Invalid Request"
    });
  }
  else if(req.accepts("json")) {
    res.status(400).send({error: "Invalid Request"});
  }
}


/*Show the 401 page*/
app.locals.send401 = function(req, res) {
  if(req.accepts("html")) {
    res.status(401).render("pages/error.pug", {
      session: req.session, 
      title: "401",
      error: "401: Non-Authorized Request"
    });
  }
  else if(req.accepts("json")) {
    res.status(401).json({error: "Non-Authorized Request"});
  }
}


/*Show the 500 page*/
app.locals.send500 = function(req, res) {
  if(req.accepts("html")) {
    res.status(500)
    .send(pug.renderFile("views/pages/error.pug", {
      session: req.session, 
      title: "500",
      error: "500: Internal Server Error"
    }));
  }
  else if(req.accepts("json")) {
    res.status(500).send({error: "Internal Server Error"});
  }
}


//Send 404 if any other get request is made 
app.get("*", function(req, res) {
  req.app.locals.send404(req, res);
  return;
});


db.on("error", console.error.bind(console, "Connection error."));

//start server
db.once("open", function() {
  app.listen(3000);
  console.log("Server running on port 3000");
});