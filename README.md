# Movie Database
This project was created for COMP2406 in 2021. The focus was on functionality over aesthetics.
![Preview of homepage](./docs/images/homepage.png)

## Features
### View Movies
- Search movies based on title, genre, and actors
![Preview of movie list](./docs/images/movie-list.png)
- View movie details and reviews
![Preview of movie page](./docs/images/movie-page.png)
### User Accounts
- Save movies to a watchlist
- Follow other users and actors
- Leave movie reviews
- View other users' reviews and watchlist
![Preview of user page](./docs/images/user-page.png)
- View notifications for new reviews left by people you follow and new movies actors you follow appear in
- View movie recommendations based on watchlist
- Upgrade to a contributing account to add new movies and actors
###
<hr/>

## Dependencies
- Express
- express-session
- Faker.js
- MongoDB
- Mongoose
- Pug
<hr/>

## Setup
- Install dependencies: `npm install`
- Setup the database
  - Run the Mongo daemon: `mongod --dbpath={your_path}`
  - Initialize the database: `node database-initializer.js`
- Start server: `npm start`
