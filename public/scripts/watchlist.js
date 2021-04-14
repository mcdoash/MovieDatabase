function changeList(type, movie, user) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 201) {
                alert("Successfully added movie to watchlist.");
                location.reload();
            }
            else if(this.status == 200) {
                alert("Successfully removed movie from watchlist.");
                location.reload();
            }
            else if(this.status == 401)
                alert("Non-Authorized Request. Please log in to continue.");
            else if(this.status == 404)
                alert("Invalid Request.");
            else if(this.status == 500)
                alert("Server Error.");
		}
	}
    let href = "/users/" + user + "/watchlist/" + movie; 
    console.log(user + "\n" + movie + "\n" + href)
	req.open(type, href);
	req.send();
}