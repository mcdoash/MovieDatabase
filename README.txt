COMP2406 PROJECT CHECK-IN
Ashley McDonald 101119938

COMPONENT LOCATIONS
   - Outline of data model: Data-Model-Outline.pdf
   - RESTful design: Restful-Design-Document.pdf
   - Node.js server: code folder 

RUNNING THE SERVER
   - `npm install' in code directory
   - `node server.js` in code directory


NAVIGATING THE CODE
   - Each pug file inherits layout.pug (and in turn includes mixins.pug)
   - Most sass files contain main.css. All pages require it 

Path					Pug File		    Sass File
------------------------------------------------------------------------------
/   (logged in)				homepage.pug	    accounts.scss
/   (logged out)				index.pug	    accounts.scss
/login					signin.pug	    accounts.scss
/contribute				contribute.pug	    contribute.scss
/search					search.pug	    search.scss
/movies					movie-list.pug	    search.scss
/movies/{movieID}			movie.pug	    movie.scss
/movies/{movieID}/reviews		review-list.pug	    review.scss
/people/{personID}			person.pug	    people.scss
/users/{userID}				user.pug		    user.scss
/users/{userID}/watchlist		movie-list.pug	    search.scss
/users/{username}/reviews		review-list.pug	    review.scss
/users/{username}/reviews/{reviewID}	review-list.pug	    review.scss
/404					error.pug		
/401					error.pug		



FINDING REQUIREMENTS
   - Change between regular and contributing 
	- button on their profile page 
	- "/users/currentUser"
   - View users and people they're following
	- on their profile page 
	- "/users/currentUser"
   - Add users and people to following list
	- button on the user/person's profile page 
	- "/users/otherUser", "/people/id"
   - Remove users and people from following list
	- on their profile page beside the name
	- "/users/currentUser"
   - View a user's watched movies
	- subset on their profile page and entirety from watchlist page
	- "/users/username, "/users/username/watchlist"
   - Add a movie to their watchlist
	- button on the movie's page above the poster
	- "/movie/id"
   - Remove a movie from their watchlist
	- button on the movie's page above the poster or on their watchlist
	- "/movie/id", "/users/currentUser", "/users/currentUser/watchlist"
   - View recommended movies
	- from the homepage when logged in
	- "/"
   - View notifications
	- from the homepage when logged in
	- "/"
   - Search movies
	- title search using the search bar in the header
	- advanced search at "/search"
  - View a user's reviews
	- subset on their profile page and entirety from their review page
	- "/users/username", "/users/username/reviews"
	- "/users/username/reviews/reviewID" for a particular review
   - View a movie's reviews
	- subset on the movie's page and entirety on its review page
	- "/movies/id", "/movies/id/reviews"
   

Must be "logged in" to:
   - Create a review
   - Follow movie's & people/users
   - See recommendations and notifications
   - Contribute
